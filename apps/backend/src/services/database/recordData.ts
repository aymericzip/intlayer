import { createHash } from 'node:crypto';
import {
  type AutoFillTarget,
  applyTranslatableWrite,
  DatabaseError,
  type FieldTranslations,
  getAtPath,
  isPlainObject,
  type LocalizedValue,
  type PlainObject,
  type RecordTranslations,
  setAtPath,
  toCanonicalJson,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import type { UniqueKeyDocument } from '@/types/database.types';
import {
  reviveSchemaDates,
  type TableContext,
  toWireValue,
} from './tableContext';

/** Stored content of a record, ready to be written. */
export type PreparedRecordData = {
  data: PlainObject;
  translations: RecordTranslations;
  sourceLocale: Locale;
};

/** Previous state of a record, for an update. */
export type PreviousRecordData = PreparedRecordData;

/** Inputs of {@link prepareRecordData}. */
export type PrepareRecordDataInput = {
  context: TableContext;
  /** Written fields, in their wire form (dates as ISO strings). */
  input: PlainObject;
  /** `insert`: a whole record. `patch`: the top-level fields given replace theirs. */
  mode: 'insert' | 'patch';
  previous?: PreviousRecordData;
  /** Locale of the translatable values written as strings. */
  locale?: Locale;
  now: Date;
};

/** One issue of a record that fails its schema. */
export type RecordValidationIssue = {
  path: string;
  code: string;
  message: string;
};

/** Hash of a source value, recorded in its translation states (spec §7.2). */
export const hashSourceValue = (value: string): string =>
  `sha256:${createHash('sha256').update(value).digest('hex')}`;

/**
 * Auto-fill of a field (spec §7.4): on when the table declares `autoFill` and
 * the field does not opt out with `translatable(…, { autoFill: false })`.
 *
 * @param context - Table.
 * @param path - Translatable path.
 */
export const getAutoFillTarget = (
  context: TableContext,
  path: string
): AutoFillTarget => {
  const tableAutoFill = context.definition.options.autoFill;
  const options = typeof tableAutoFill === 'object' ? tableAutoFill : {};
  const isFieldEnabled =
    context.analysis.fieldsByPath.get(path)?.translatable?.autoFill !== false;

  return {
    enabled: Boolean(tableAutoFill) && isFieldEnabled,
    locales: options.locales?.length
      ? options.locales.filter((locale) =>
          context.locales.locales.includes(locale)
        )
      : context.locales.locales,
    overwriteManual: options.overwriteManual ?? false,
  };
};

/** Raises `VALIDATION_FAILED` with the given issues. */
export const failValidation = (
  table: string,
  issues: RecordValidationIssue[]
): never => {
  throw new DatabaseError(
    'VALIDATION_FAILED',
    { table, issues },
    issues[0]?.message ?? 'The record does not match the table schema.'
  );
};

/** Checks the locales of a value written for several locales at once. */
const assertKnownLocales = (
  context: TableContext,
  path: string,
  value: PlainObject
): void => {
  const unknownLocales = Object.keys(value).filter(
    (locale) => !context.locales.locales.includes(locale as Locale)
  );

  if (unknownLocales.length) {
    failValidation(
      context.definition.name,
      unknownLocales.map((locale) => ({
        path: `${path}.${locale}`,
        code: 'unknown_locale',
        message: `"${locale}" is not a locale of the project.`,
      }))
    );
  }
};

/** Inputs of {@link mergeWrittenFields}. */
type MergeWrittenFieldsInput = {
  context: TableContext;
  /** Content before the write, in its wire form. */
  previousData: PlainObject;
  previousTranslations: RecordTranslations;
  input: PlainObject;
  writeLocale: Locale;
  sourceLocale: Locale;
  now: Date;
};

/**
 * Merges written fields into a content (wire form): top-level fields replace
 * theirs, translatable values are applied with their statuses (spec §7.3).
 */
const mergeWrittenFields = ({
  context,
  previousData,
  previousTranslations,
  input,
  writeLocale,
  sourceLocale,
  now,
}: MergeWrittenFieldsInput): {
  data: PlainObject;
  translations: RecordTranslations;
} => {
  const nowISO = now.toISOString();
  let data: PlainObject = { ...previousData };

  for (const [field, value] of Object.entries(input)) {
    if (value !== undefined) data[field] = value;
  }

  let translations: RecordTranslations = { ...previousTranslations };

  /** Copy of the translation states without one field. */
  const withoutTranslations = (
    source: RecordTranslations,
    removedPath: string
  ): RecordTranslations =>
    Object.fromEntries(
      Object.entries(source).filter(([path]) => path !== removedPath)
    );

  for (const path of context.analysis.translatablePaths) {
    const [topLevelField = path] = path.split('.');

    if (!Object.hasOwn(input, topLevelField)) continue;

    const writtenValue = getAtPath(input, path);
    const previousValue = getAtPath(previousData, path);

    if (writtenValue === undefined) {
      // The parent object was replaced without this field: keep its values
      data = setAtPath(data, path, previousValue);
      continue;
    }

    if (writtenValue === null) {
      translations = withoutTranslations(translations, path);
      continue;
    }

    if (typeof writtenValue !== 'string' && !isPlainObject(writtenValue)) {
      continue; // Refused by the validator
    }

    if (isPlainObject(writtenValue)) {
      assertKnownLocales(context, path, writtenValue);
    }

    const result = applyTranslatableWrite({
      previousValue: isPlainObject(previousValue)
        ? (previousValue as LocalizedValue)
        : undefined,
      previousTranslations: translations[path] as FieldTranslations | undefined,
      input: writtenValue as string | LocalizedValue,
      locale: writeLocale,
      sourceLocale,
      autoFill: getAutoFillTarget(context, path),
      hashValue: hashSourceValue,
      now: nowISO,
    });

    data = setAtPath(data, path, result.value);
    translations[path] = result.translations;
  }

  // Translation states of values that no longer exist
  const keptTranslations = Object.fromEntries(
    Object.entries(translations).filter(([path]) => {
      const value = getAtPath(data, path);

      return value !== undefined && value !== null;
    })
  );

  return { data, translations: keptTranslations };
};

/**
 * Validates a whole record in its wire form and returns its stored form:
 * defaults applied, dates revived.
 *
 * @throws DatabaseError `VALIDATION_FAILED`.
 */
const validateRecordData = (
  context: TableContext,
  data: PlainObject
): PlainObject => {
  const validation = context.validator.safeParse(data);

  if (!validation.success) {
    return failValidation(
      context.definition.name,
      validation.error.issues.map((issue) => ({
        path: issue.path.map(String).join('.'),
        code: issue.code,
        message: issue.message,
      }))
    );
  }

  return reviveSchemaDates(
    validation.data,
    context.definition.jsonSchema
  ) as PlainObject;
};

/**
 * Builds the stored content of a record from a write (spec §7.3): merges the
 * written fields into the previous content, applies each translatable value
 * with its translation statuses, validates the result against the schema and
 * revives its dates.
 *
 * @param input - Table, written fields, previous state and locale.
 * @throws DatabaseError `VALIDATION_FAILED` when the record fails its schema.
 */
export const prepareRecordData = ({
  context,
  input,
  mode,
  previous,
  locale,
  now,
}: PrepareRecordDataInput): PreparedRecordData => {
  const sourceLocale =
    previous?.sourceLocale ?? locale ?? context.locales.defaultLocale;
  const merged = mergeWrittenFields({
    context,
    previousData:
      mode === 'patch' && previous
        ? (toWireValue(previous.data) as PlainObject)
        : {},
    previousTranslations:
      mode === 'patch' && previous ? previous.translations : {},
    input,
    writeLocale: locale ?? sourceLocale,
    sourceLocale,
    now,
  });

  return {
    data: validateRecordData(context, merged.data),
    translations: merged.translations,
    sourceLocale,
  };
};

/** Inputs of {@link prepareVariantData}. */
export type PrepareVariantDataInput = {
  context: TableContext;
  /** Base record of the variant. */
  base: PreparedRecordData;
  /** Overridden fields of the variant before the write. */
  previousVariant?: Pick<PreparedRecordData, 'data' | 'translations'>;
  input: PlainObject;
  locale?: Locale;
  now: Date;
};

/**
 * Builds the stored content of a variant (spec §8.3): the fields it
 * overrides only. A translatable field is replaced as a whole, with its own
 * translations; the record served (base merged with the variant) must match
 * the schema.
 *
 * @param input - Base record, previous variant and written fields.
 * @throws DatabaseError `VALIDATION_FAILED`.
 */
export const prepareVariantData = ({
  context,
  base,
  previousVariant,
  input,
  locale,
  now,
}: PrepareVariantDataInput): Pick<
  PreparedRecordData,
  'data' | 'translations'
> => {
  const merged = mergeWrittenFields({
    context,
    previousData: previousVariant
      ? (toWireValue(previousVariant.data) as PlainObject)
      : {},
    previousTranslations: previousVariant?.translations ?? {},
    input,
    writeLocale: locale ?? base.sourceLocale,
    sourceLocale: base.sourceLocale,
    now,
  });
  const servedData = validateRecordData(context, {
    ...(toWireValue(base.data) as PlainObject),
    ...merged.data,
  });

  return {
    data: Object.fromEntries(
      Object.keys(merged.data).map((field) => [field, servedData[field]])
    ),
    translations: merged.translations,
  };
};

/**
 * Applies a variant to its base record (spec §8.3, promotion): the record
 * served becomes the base content.
 *
 * @param context - Table.
 * @param base - Base record.
 * @param variant - Overridden fields and their translations.
 * @throws DatabaseError `VALIDATION_FAILED`.
 */
export const promoteVariantData = (
  context: TableContext,
  base: PreparedRecordData,
  variant: Pick<PreparedRecordData, 'data' | 'translations'>
): PreparedRecordData => {
  const overriddenFields = new Set(Object.keys(variant.data));
  const isOverridden = (path: string): boolean =>
    overriddenFields.has(path.split('.')[0] ?? path);

  return {
    data: validateRecordData(context, {
      ...(toWireValue(base.data) as PlainObject),
      ...(toWireValue(variant.data) as PlainObject),
    }),
    translations: {
      ...Object.fromEntries(
        Object.entries(base.translations).filter(
          ([path]) => !isOverridden(path)
        )
      ),
      ...Object.fromEntries(
        Object.entries(variant.translations).filter(([path]) =>
          isOverridden(path)
        )
      ),
    },
    sourceLocale: base.sourceLocale,
  };
};

/**
 * Whether a patch only writes translations: translatable values outside the
 * source locale (spec §10.2.3, note 4). Grants the write to a reviewer.
 *
 * @param context - Table.
 * @param patch - Written fields.
 * @param locale - Locale of the values written as strings.
 * @param sourceLocale - Source locale of the record.
 */
export const isTranslationOnlyPatch = (
  context: TableContext,
  patch: PlainObject,
  locale: Locale | undefined,
  sourceLocale: Locale
): boolean => {
  const translatablePaths = new Set(context.analysis.translatablePaths);

  const isTranslationValue = (path: string, value: unknown): boolean => {
    if (translatablePaths.has(path)) {
      if (typeof value === 'string') {
        return (locale ?? sourceLocale) !== sourceLocale;
      }

      return isPlainObject(value) && !Object.hasOwn(value, sourceLocale);
    }

    return (
      isPlainObject(value) &&
      Object.keys(value).length > 0 &&
      Object.entries(value).every(([key, entry]) =>
        isTranslationValue(`${path}.${key}`, entry)
      )
    );
  };

  return (
    Object.keys(patch).length > 0 &&
    Object.entries(patch).every(([field, value]) =>
      isTranslationValue(field, value)
    )
  );
};

/**
 * Checks the locales a member restricted by `allowedLocales` writes (spec
 * §10.2.4 #4): translatable values in allowed locales only; monolingual
 * fields are read-only, since they hold for every locale.
 *
 * @param context - Table.
 * @param input - Written fields.
 * @param locale - Locale of the values written as strings.
 * @param allowedLocales - Locales of the member, `null` when unrestricted.
 * @throws DatabaseError `LOCALE_NOT_ALLOWED`.
 */
export const assertAllowedWriteLocales = (
  context: TableContext,
  input: PlainObject,
  locale: Locale,
  allowedLocales: Locale[] | null | undefined
): void => {
  if (!allowedLocales) return;

  const translatablePaths = new Set(context.analysis.translatablePaths);
  const refuse = (field: string, refusedLocale?: string): never => {
    throw new DatabaseError(
      'LOCALE_NOT_ALLOWED',
      { field, ...(refusedLocale ? { locale: refusedLocale } : {}) },
      refusedLocale
        ? `Writing "${field}" in "${refusedLocale}" is not allowed.`
        : `"${field}" holds for every locale and is read-only for this member.`
    );
  };

  const checkValue = (path: string, value: unknown): void => {
    if (translatablePaths.has(path)) {
      const writtenLocales =
        typeof value === 'string'
          ? [locale]
          : isPlainObject(value)
            ? Object.keys(value)
            : [];

      for (const writtenLocale of writtenLocales) {
        if (!allowedLocales.includes(writtenLocale as Locale)) {
          refuse(path, writtenLocale);
        }
      }
      return;
    }

    if (isPlainObject(value)) {
      for (const [key, entry] of Object.entries(value)) {
        checkValue(`${path}.${key}`, entry);
      }
      return;
    }

    refuse(path);
  };

  for (const [field, value] of Object.entries(input)) {
    checkValue(field, value);
  }
};

/**
 * Values of the `unique` indexes of a record (spec §6.3). A translatable
 * field is unique per locale; a missing value is not indexed.
 *
 * @param context - Table.
 * @param data - Stored content.
 */
export const getUniqueKeys = (
  context: TableContext,
  data: PlainObject
): Pick<UniqueKeyDocument, 'field' | 'locale' | 'value'>[] =>
  context.uniqueIndexes.flatMap(
    (index): Pick<UniqueKeyDocument, 'field' | 'locale' | 'value'>[] => {
      const field = index.fields.join(',');
      const translatableFields = index.fields.filter(
        (path) => context.analysis.fieldsByPath.get(path)?.translatable
      );

      const readValues = (locale: Locale | null): unknown[] | null => {
        const values = index.fields.map((path) => {
          const value = getAtPath(data, path);

          return locale &&
            translatableFields.includes(path) &&
            isPlainObject(value)
            ? value[locale]
            : value;
        });

        return values.some((value) => value === undefined || value === null)
          ? null
          : values;
      };

      if (translatableFields.length === 0) {
        const values = readValues(null);

        return values
          ? [{ field, locale: null, value: toCanonicalJson(values) }]
          : [];
      }

      const locales = new Set(
        translatableFields.flatMap((path) => {
          const value = getAtPath(data, path);

          return isPlainObject(value) ? (Object.keys(value) as Locale[]) : [];
        })
      );

      return [...locales].flatMap((locale) => {
        const values = readValues(locale);

        return values
          ? [{ field, locale, value: toCanonicalJson(values) }]
          : [];
      });
    }
  );

/** A reference held by a record (spec §4.6). */
export type HeldReference = {
  field: string;
  toTable: string;
  toId: string;
  onDelete: 'restrict' | 'cascade' | 'unlink';
};

/**
 * References held by a record: top-level reference fields, one entry per id.
 *
 * @param context - Table.
 * @param data - Stored content.
 */
export const getHeldReferences = (
  context: TableContext,
  data: PlainObject
): HeldReference[] =>
  context.analysis.references.flatMap((field) => {
    const reference = field.reference;
    const value = data[field.path];

    if (!reference) return [];

    const ids = Array.isArray(value)
      ? value.filter((entry): entry is string => typeof entry === 'string')
      : typeof value === 'string'
        ? [value]
        : [];

    return [...new Set(ids)].map((toId) => ({
      field: field.path,
      toTable: reference.ref,
      toId,
      onDelete: reference.onDelete,
    }));
  });
