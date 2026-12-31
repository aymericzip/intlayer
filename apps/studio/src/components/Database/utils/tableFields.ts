import type {
  DatabaseRecordAPI,
  DatabaseTableAPI,
} from '@intlayer/backend-contract/database';
import {
  analyzeTableSchema,
  type FieldKind,
  type FieldTranslations,
  getLocaleFallbackChain,
  type LocalizedValue,
  resolveLocalizedValue,
  type TableField,
  type TableSchemaAnalysis,
  type TranslationStatus,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';

/** Parts of a table the CMS reads to lay out its fields. */
export type TableShape = Pick<DatabaseTableAPI, 'jsonSchema' | 'options'> &
  Partial<Pick<DatabaseTableAPI, 'storage'>>;

/** Fields every record has, shown and sortable in every table. */
export const SYSTEM_COLUMNS = ['_id', '_createdAt', '_updatedAt'] as const;

/** Name of a system column. */
export type SystemColumn = (typeof SYSTEM_COLUMNS)[number];

/**
 * Flattens the JSON Schema of a table into its fields (shared with the SDK).
 *
 * @param table - Table as returned by the API.
 */
export const analyzeTable = (table: TableShape): TableSchemaAnalysis =>
  analyzeTableSchema(table.jsonSchema);

/** Top-level fields: the columns of the grid and the fields of the form. */
export const getTopLevelFields = (
  analysis: TableSchemaAnalysis
): TableField[] => analysis.fields.filter((field) => field.depth === 0);

/** Kinds a sort can compare. */
const SCALAR_KINDS: ReadonlySet<FieldKind> = new Set([
  'string',
  'number',
  'integer',
  'boolean',
  'date',
  'enum',
  'literal',
]);

/** Whether a column can be sorted, and why not (UI-21). */
export type SortableState =
  | { sortable: true }
  | { sortable: false; reason: 'notScalar' | 'notIndexed' };

/**
 * Whether the grid can sort on a field (spec §6.3): any scalar field in
 * shared storage, only the first field of a declared index in dedicated
 * storage, never an array or an object.
 *
 * @param field - Top-level field.
 * @param table - Storage and indexes of the table.
 */
export const getSortableState = (
  field: TableField,
  table: TableShape
): SortableState => {
  if (!SCALAR_KINDS.has(field.kind) || field.reference?.many) {
    return { sortable: false, reason: 'notScalar' };
  }

  if (table.storage === 'dedicated') {
    const isIndexed = table.options.indexes.some(
      (index) => index.fields[0] === field.path
    );

    if (!isIndexed) return { sortable: false, reason: 'notIndexed' };
  }

  return { sortable: true };
};

/** Fields that name a record, best first, whatever their order in the schema. */
const TITLE_FIELD_NAMES = [
  'title',
  'name',
  'label',
  'heading',
  'headline',
  'subject',
  'question',
  'fullname',
  'displayname',
  'username',
  'slug',
  'key',
];

/** Fields that hold a text to read rather than a title. */
const LONG_TEXT_FIELD_NAMES: ReadonlySet<string> = new Set([
  'answer',
  'bio',
  'biography',
  'body',
  'content',
  'description',
  'excerpt',
  'message',
  'summary',
  'text',
]);

/** Length from which a text field is not a title. */
const LONG_TEXT_LENGTH = 300;

/** `displayName`, `display_name` and `Display Name` are the same name. */
const normalizeFieldName = (name: string): string =>
  name.toLowerCase().replace(/[^a-z0-9]/g, '');

const isLongTextField = ({ name, schema }: TableField): boolean =>
  // `markdown` and the like
  Boolean(
    schema.intlayer && 'format' in schema.intlayer && schema.intlayer.format
  ) ||
  (schema.maxLength ?? 0) >= LONG_TEXT_LENGTH ||
  LONG_TEXT_FIELD_NAMES.has(normalizeFieldName(name));

/**
 * Field naming a record in lists, reference pickers and page titles (UI-30):
 * a field named like a title, else the first short text, else any text, and
 * `_id` without any. The order of the schema is not enough: the content of an
 * article may come before its title.
 *
 * @param analysis - Fields of the table.
 */
export const getDisplayFieldPath = (analysis: TableSchemaAnalysis): string => {
  const textFields = getTopLevelFields(analysis).filter(
    (field) => field.kind === 'string' && !field.reference
  );
  const titleField = TITLE_FIELD_NAMES.map((titleName) =>
    textFields.find((field) => normalizeFieldName(field.name) === titleName)
  ).find(Boolean);

  return (
    (
      titleField ??
      textFields.find((field) => !isLongTextField(field)) ??
      textFields[0]
    )?.path ?? '_id'
  );
};

/** Longest title made from the text of a record. */
const RECORD_TITLE_MAX_LENGTH = 60;

/**
 * One-line title of a record from its display value: the first line with
 * text, without markdown syntax, cut between two words.
 *
 * @param value - Resolved value of the display field.
 */
export const formatRecordTitle = (value: unknown): string => {
  const [firstLine = ''] = formatCellText(value)
    .split('\n')
    .map((line) =>
      line
        // Links and images keep their label
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        // Heading, quote and list markers
        .replace(/^\s*(?:#{1,6}|>|[-*+]|\d+\.)\s+/, '')
        .replace(/\*{1,3}|~~|`+/g, '')
        .trim()
    )
    .filter(Boolean);

  if (firstLine.length <= RECORD_TITLE_MAX_LENGTH) return firstLine;

  const cutLine = firstLine.slice(0, RECORD_TITLE_MAX_LENGTH);

  return `${cutLine.slice(0, cutLine.lastIndexOf(' ')).trim() || cutLine}…`;
};

/** Value of a cell, resolved to one locale for a translatable field. */
export type ResolvedCellValue = {
  value: unknown;
  /** Locale the value comes from, for a translatable field. */
  locale?: Locale;
  /** The value comes from another locale than the requested one (UI-23). */
  isFallback: boolean;
  /** Status in the requested locale, for a translatable field. */
  status?: TranslationStatus | 'missing';
};

/** Inputs of {@link resolveCellValue}. */
export type ResolveCellValueInput = {
  record: DatabaseRecordAPI;
  field: TableField;
  locale: Locale;
  defaultLocale: Locale;
};

/**
 * Reads the value of a top-level field of a record. A translatable field
 * read without locale holds one value per locale: it is resolved with the
 * same fallback chain as the SDK (spec §7.6). Read with a locale, it already
 * holds a string, and its status comes from `translationStatuses`.
 *
 * @param input - Record, field and locales.
 */
export const resolveCellValue = ({
  record,
  field,
  locale,
  defaultLocale,
}: ResolveCellValueInput): ResolvedCellValue => {
  const value = record.data[field.path];

  if (!field.translatable) return { value, isFallback: false };

  if (typeof value !== 'object' || value === null) {
    return {
      value,
      isFallback: record.translationStatuses?.[field.path] === 'missing',
      status: record.translationStatuses?.[field.path],
    };
  }

  const translations = record.translations?.[field.path] as
    | FieldTranslations
    | undefined;
  const resolved = resolveLocalizedValue(
    value as LocalizedValue<unknown>,
    translations,
    getLocaleFallbackChain({
      locale,
      defaultLocale,
      sourceLocale: record.sourceLocale,
    })
  );

  return {
    value: resolved?.value,
    locale: resolved?.locale,
    isFallback: Boolean(resolved && resolved.locale !== locale),
    status: translations?.[locale]?.status ?? 'missing',
  };
};

/**
 * Text of a value in a grid cell: never rendered as markdown (UI-25).
 *
 * @param value - Resolved value.
 */
export const formatCellText = (value: unknown): string => {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return JSON.stringify(value);
};

/** Statuses the AI fill writes: values that are absent or failed. */
const FILLABLE_STATUSES: ReadonlySet<ResolvedCellValue['status']> = new Set([
  'missing',
  'failed',
]);

/** Inputs of {@link getMissingTranslationRecordIds}. */
export type MissingTranslationInput = {
  records: DatabaseRecordAPI[];
  fields: TableField[];
  locale: Locale;
  defaultLocale: Locale;
};

/**
 * Records with at least one translatable value to fill in a locale, like the
 * missing cells the dictionary grid translates. The source locale of a record
 * is never a target.
 *
 * @param input - Records, translatable fields and the target locale.
 */
export const getMissingTranslationRecordIds = ({
  records,
  fields,
  locale,
  defaultLocale,
}: MissingTranslationInput): string[] =>
  records
    .filter(
      (record) =>
        record.sourceLocale !== locale &&
        fields.some(
          (field) =>
            field.translatable &&
            FILLABLE_STATUSES.has(
              resolveCellValue({ record, field, locale, defaultLocale }).status
            )
        )
    )
    .map((record) => record._id);
