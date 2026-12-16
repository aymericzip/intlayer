import type { Locale } from '@intlayer/types/allLocales';
import { getAtPath, isPlainObject, type PlainObject, setAtPath } from './paths';

/** Value of a translatable field: one entry per locale. */
export type LocalizedValue<Value = string> = Partial<Record<Locale, Value>>;

/** Status of one locale of one translatable field (spec §7.2). */
export type TranslationStatus =
  | 'source'
  | 'manual'
  | 'auto'
  | 'pending'
  | 'stale'
  | 'failed';

/** Translation state of one locale of one field. */
export type TranslationState = {
  status: TranslationStatus;
  /** Hash of the source value the translation was made from. */
  sourceHash?: string;
  /** ISO 8601 date of the last change. */
  updatedAt: string;
  /** Why the translation failed (`STORAGE_LIMIT_REACHED`…). */
  reason?: string;
};

/** Translation states of one field, per locale. */
export type FieldTranslations = Partial<Record<Locale, TranslationState>>;

/** Translation states of a record, per field path. */
export type RecordTranslations = Record<string, FieldTranslations>;

/** Inputs of {@link getLocaleFallbackChain}. */
export type LocaleFallbackInput = {
  locale: Locale;
  fallbackLocale?: Locale;
  defaultLocale: Locale;
  sourceLocale: Locale;
};

/**
 * Order in which locales are tried when reading a translatable field (spec
 * §7.6): requested locale, `fallbackLocale`, `defaultLocale`, `sourceLocale`.
 *
 * @param input - Locales of the request, the project and the record.
 */
export const getLocaleFallbackChain = ({
  locale,
  fallbackLocale,
  defaultLocale,
  sourceLocale,
}: LocaleFallbackInput): Locale[] => [
  ...new Set(
    [locale, fallbackLocale, defaultLocale, sourceLocale].filter(
      (candidate): candidate is Locale => Boolean(candidate)
    )
  ),
];

/** Value read for one translatable field. */
export type ResolvedLocalizedValue<Value> = {
  value: Value;
  /** Locale the value comes from: differs from the request on a fallback. */
  locale: Locale;
  status: TranslationStatus | undefined;
};

/**
 * Picks the value of a translatable field for a locale chain: the first
 * locale that holds a value not `pending` wins.
 *
 * @param values - Stored value, one entry per locale.
 * @param translations - Translation states of the field.
 * @param chain - Locales to try, from {@link getLocaleFallbackChain}.
 * @returns The value with its locale, or `undefined` when no locale has one.
 */
export const resolveLocalizedValue = <Value>(
  values: LocalizedValue<Value> | undefined,
  translations: FieldTranslations | undefined,
  chain: Locale[]
): ResolvedLocalizedValue<Value> | undefined => {
  if (!values) return undefined;

  for (const locale of chain) {
    const value = values[locale];
    const status = translations?.[locale]?.status;

    if (value === undefined || status === 'pending') continue;

    return { value, locale, status };
  }

  return undefined;
};

/** Record content with translatable fields resolved to one locale. */
export type LocalizedRecordData = {
  data: PlainObject;
  /** Status of each translatable field in the requested locale. */
  statuses: Record<string, TranslationStatus | 'missing'>;
  /** Fields whose value comes from another locale, with that locale. */
  fallbacks: Record<string, Locale>;
};

/**
 * Replaces each translatable field of a record by its value in a locale chain.
 * Monolingual fields are left as they are.
 *
 * @param data - Stored record content.
 * @param translations - Translation states of the record.
 * @param translatablePaths - Paths of the translatable fields.
 * @param chain - Locales to try, from {@link getLocaleFallbackChain}.
 */
export const localizeRecordData = (
  data: PlainObject,
  translations: RecordTranslations,
  translatablePaths: string[],
  chain: Locale[]
): LocalizedRecordData => {
  const requestedLocale = chain[0];
  let localizedData = data;
  const statuses: LocalizedRecordData['statuses'] = {};
  const fallbacks: LocalizedRecordData['fallbacks'] = {};

  for (const path of translatablePaths) {
    const storedValue = getAtPath(data, path);

    if (storedValue === undefined || storedValue === null) continue;

    const fieldTranslations = translations[path];
    const resolved = isPlainObject(storedValue)
      ? resolveLocalizedValue(
          storedValue as LocalizedValue<unknown>,
          fieldTranslations,
          chain
        )
      : undefined;

    localizedData = setAtPath(localizedData, path, resolved?.value);

    const requestedStatus = requestedLocale
      ? fieldTranslations?.[requestedLocale]?.status
      : undefined;

    statuses[path] =
      requestedStatus ??
      (resolved?.locale === requestedLocale ? 'source' : 'missing');

    if (resolved && resolved.locale !== requestedLocale) {
      fallbacks[path] = resolved.locale;
    }
  }

  return { data: localizedData, statuses, fallbacks };
};

/** Auto-fill settings of the table, for the locales a write affects. */
export type AutoFillTarget = {
  /** Whether Auto-fill runs on this field. */
  enabled: boolean;
  /** Locales the AI fills (all project locales by default). */
  locales: Locale[];
  /** Re-translate values written by hand when the source changes. */
  overwriteManual: boolean;
};

/** Inputs of {@link applyTranslatableWrite}. */
export type TranslatableWriteInput = {
  /** Stored value before the write (`undefined` on insert). */
  previousValue: LocalizedValue | undefined;
  previousTranslations: FieldTranslations | undefined;
  /** A string in `locale`, or several locales at once. */
  input: string | LocalizedValue;
  /** Locale of the write. */
  locale: Locale;
  /** Source locale of the record. */
  sourceLocale: Locale;
  autoFill: AutoFillTarget;
  /** Hash of a source value (`sha256`, synchronous in the backend). */
  hashValue: (value: string) => string;
  /** ISO 8601 date of the write. */
  now: string;
};

/** Result of {@link applyTranslatableWrite}. */
export type TranslatableWriteResult = {
  value: LocalizedValue;
  translations: FieldTranslations;
  /** The source value changed: an Auto-fill job is needed. */
  sourceChanged: boolean;
  /** Locales waiting for Auto-fill. */
  pendingLocales: Locale[];
};

/** Status of an existing translation once the source changed (spec §7.3). */
const getStatusAfterSourceChange = (
  status: TranslationStatus | undefined,
  autoFill: AutoFillTarget
): TranslationStatus | undefined => {
  switch (status) {
    case 'auto':
    case 'pending':
    case 'failed':
    case undefined:
      return autoFill.enabled
        ? 'pending'
        : status === 'auto'
          ? 'stale'
          : status;
    case 'manual':
    case 'stale':
      return autoFill.enabled && autoFill.overwriteManual ? 'pending' : 'stale';
    case 'source':
      return 'source';
  }
};

/**
 * Applies a write to a translatable field and updates its translation
 * statuses (spec §7.3):
 *
 * - in the source locale: new `sourceHash`; `auto` translations go back to
 *   `pending`, `manual` ones become `stale` (unless `overwriteManual`);
 * - in another locale: the value is stored with the `manual` status;
 * - several locales at once: the source locale first, the others `manual`.
 *
 * @param input - Previous state, written value and Auto-fill settings.
 */
export const applyTranslatableWrite = (
  input: TranslatableWriteInput
): TranslatableWriteResult => {
  const { locale, sourceLocale, autoFill, hashValue, now } = input;
  const value: LocalizedValue = { ...(input.previousValue ?? {}) };
  const translations: FieldTranslations = {
    ...(input.previousTranslations ?? {}),
  };
  const writtenValues: LocalizedValue =
    typeof input.input === 'string' ? { [locale]: input.input } : input.input;
  let sourceChanged = false;

  const sourceInput = writtenValues[sourceLocale];

  if (sourceInput !== undefined) {
    const sourceHash = hashValue(sourceInput);

    if (translations[sourceLocale]?.sourceHash !== sourceHash) {
      sourceChanged = true;
      value[sourceLocale] = sourceInput;
      translations[sourceLocale] = {
        status: 'source',
        sourceHash,
        updatedAt: now,
      };

      for (const targetLocale of autoFill.locales) {
        if (targetLocale === sourceLocale) continue;

        const status = getStatusAfterSourceChange(
          translations[targetLocale]?.status,
          autoFill
        );

        if (status === undefined) continue;

        translations[targetLocale] = {
          ...translations[targetLocale],
          status,
          updatedAt: now,
        };
      }
    }
  }

  const currentSourceHash = translations[sourceLocale]?.sourceHash;

  for (const [writtenLocale, writtenValue] of Object.entries(writtenValues) as [
    Locale,
    string,
  ][]) {
    if (writtenLocale === sourceLocale || writtenValue === undefined) continue;

    value[writtenLocale] = writtenValue;
    translations[writtenLocale] = {
      status: 'manual',
      ...(currentSourceHash ? { sourceHash: currentSourceHash } : {}),
      updatedAt: now,
    };
  }

  const pendingLocales = (Object.keys(translations) as Locale[]).filter(
    (candidate) => translations[candidate]?.status === 'pending'
  );

  return { value, translations, sourceChanged, pendingLocales };
};

/**
 * Whether an Auto-fill result may still be written: the source must not have
 * changed since the job started (spec §7.5). Otherwise the result is dropped,
 * a newer job being already queued.
 *
 * @param translations - Current translation states of the field.
 * @param sourceLocale - Source locale of the record.
 * @param expectedSourceHash - Source hash read when the job started.
 */
export const canWriteAutoFillResult = (
  translations: FieldTranslations | undefined,
  sourceLocale: Locale,
  expectedSourceHash: string
): boolean => translations?.[sourceLocale]?.sourceHash === expectedSourceHash;
