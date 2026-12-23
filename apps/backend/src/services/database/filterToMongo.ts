import {
  DatabaseError,
  type FilterCondition,
  type FilterNode,
  type FilterScalar,
  getAtPath,
  isPlainObject,
  type SortKey,
} from '@intlayer/db/core';
import { escapeRegularExpression } from '@utils/escapeRegularExpression';
import { type mongo, Types } from 'mongoose';
import type { RecordDocument } from '@/types/database.types';

/** MongoDB filter on `database_records`. */
export type RecordFilter = mongo.Filter<RecordDocument>;

/** One sort key, resolved to its MongoDB path. */
export type MongoSortKey = {
  /** Path in the stored document (`data.title.fr`, `createdAt`, `_id`). */
  path: string;
  direction: SortKey['direction'];
  /** The value is a date: revived as such from a cursor. */
  isDate: boolean;
};

/** Stored path of a system field of the filter DSL. */
const SYSTEM_FIELD_PATHS = new Map([
  ['_id', '_id'],
  ['_createdAt', 'createdAt'],
  ['_updatedAt', 'updatedAt'],
]);

/**
 * Path of a filtered or sorted field in a stored record: system fields map to
 * the document metadata, translatable fields to the value of one locale.
 *
 * @param field - Dotted path of the field, or a system field.
 * @param locale - Locale compared, for a translatable field.
 */
export const getStoredFieldPath = (field: string, locale?: string): string =>
  SYSTEM_FIELD_PATHS.get(field) ??
  (locale ? `data.${field}.${locale}` : `data.${field}`);

/** Whether a string is the hexadecimal form of an ObjectId. */
export const isObjectIdString = (value: string): boolean =>
  /^[0-9a-f]{24}$/i.test(value);

/**
 * Converts a record id received over HTTP into an ObjectId.
 *
 * @param recordId - Id from the URL, the body or a filter.
 * @returns The ObjectId, or `null` when the string is not an id.
 */
export const toRecordObjectId = (recordId: string): Types.ObjectId | null =>
  isObjectIdString(recordId) ? new Types.ObjectId(recordId) : null;

/** Converts the operand of an `_id` condition into ObjectIds. */
const toIdOperand = (
  value: FilterScalar | FilterScalar[]
): Types.ObjectId | Types.ObjectId[] => {
  const convert = (scalar: FilterScalar): Types.ObjectId => {
    const objectId =
      typeof scalar === 'string' ? toRecordObjectId(scalar) : null;

    if (!objectId) {
      throw new DatabaseError(
        'INVALID_ARGUMENTS',
        { field: '_id' },
        `"${String(scalar)}" is not a record id.`
      );
    }

    return objectId;
  };

  return Array.isArray(value) ? value.map(convert) : convert(value);
};

/** Translates one condition of the DSL. */
const translateCondition = (condition: FilterCondition): RecordFilter => {
  const path = getStoredFieldPath(condition.field, condition.locale);
  const value =
    condition.field === '_id' && condition.operator !== 'exists'
      ? toIdOperand(condition.value)
      : condition.value;

  switch (condition.operator) {
    case 'eq':
    case 'has':
      return { [path]: value };
    case 'ne':
      return { [path]: { $ne: value } };
    case 'in':
      return { [path]: { $in: value } };
    case 'nin':
      return { [path]: { $nin: value } };
    case 'gt':
      return { [path]: { $gt: value } };
    case 'gte':
      return { [path]: { $gte: value } };
    case 'lt':
      return { [path]: { $lt: value } };
    case 'lte':
      return { [path]: { $lte: value } };
    case 'exists':
      // `null` counts as absent, as in the SDK
      return value ? { [path]: { $ne: null } } : { [path]: null };
    case 'contains':
      return {
        [path]: {
          $regex: escapeRegularExpression(String(value)),
          $options: 'i',
        },
      };
  }
};

/**
 * Translates a validated filter tree ({@link FilterNode}, from `parseFilter`)
 * into a MongoDB filter on the stored records. The DSL is closed, so no
 * operator of the request reaches MongoDB as is.
 *
 * @param node - Validated tree, `null` for no filter.
 */
export const filterToMongo = (node: FilterNode | null): RecordFilter => {
  if (!node) return {};

  switch (node.type) {
    case 'and':
      return node.conditions.length === 0
        ? {}
        : { $and: node.conditions.map(filterToMongo) };
    case 'or':
      return node.conditions.length === 0
        ? {}
        : { $or: node.conditions.map(filterToMongo) };
    case 'condition':
      return translateCondition(node);
  }
};

/**
 * Resolves the sort keys of a list: the requested keys, then `_id`, which
 * makes the order total and the cursors stable.
 *
 * @param sortKeys - Keys from `parseOrderBy`.
 */
export const toMongoSortKeys = (sortKeys: SortKey[]): MongoSortKey[] => [
  ...sortKeys
    .filter((sortKey) => sortKey.field !== '_id')
    .map((sortKey) => ({
      path: getStoredFieldPath(sortKey.field, sortKey.locale),
      direction: sortKey.direction,
      isDate: sortKey.kind === 'date',
    })),
  {
    path: '_id',
    direction:
      sortKeys.find((sortKey) => sortKey.field === '_id')?.direction ?? 'asc',
    isDate: false,
  },
];

/** Sort specification of the MongoDB driver. */
export const toMongoSort = (sortKeys: MongoSortKey[]): Record<string, 1 | -1> =>
  Object.fromEntries(
    sortKeys.map((sortKey) => [
      sortKey.path,
      sortKey.direction === 'asc' ? 1 : -1,
    ])
  );

/**
 * Collation of a list sorted by a translatable field, so `é` sorts with `e`
 * in French. MongoDB knows the language, not the region (`en-GB` → `en`).
 *
 * @param sortKeys - Keys from `parseOrderBy`.
 */
export const getSortCollation = (
  sortKeys: SortKey[]
): mongo.CollationOptions | undefined => {
  const locale = sortKeys.find((sortKey) => sortKey.locale)?.locale;

  if (!locale) return undefined;

  const language = locale.split('-')[0]?.toLowerCase();

  return language && COLLATION_LANGUAGES.has(language)
    ? { locale: language }
    : undefined;
};

/** Languages MongoDB collations support, among the usual project locales. */
const COLLATION_LANGUAGES = new Set([
  'ar',
  'bg',
  'bn',
  'ca',
  'cs',
  'da',
  'de',
  'el',
  'en',
  'es',
  'et',
  'fa',
  'fi',
  'fr',
  'he',
  'hi',
  'hr',
  'hu',
  'id',
  'is',
  'it',
  'ja',
  'ko',
  'lt',
  'lv',
  'ms',
  'nb',
  'nl',
  'pl',
  'pt',
  'ro',
  'ru',
  'sk',
  'sl',
  'sr',
  'sv',
  'th',
  'tr',
  'uk',
  'ur',
  'vi',
  'zh',
]);

/** Values of the sort keys of the last record of a page. */
type CursorPayload = {
  /** Values of the sort keys, `_id` excluded, dates as ISO strings. */
  values: (string | number | boolean | null)[];
  id: string;
};

/** Reads a stored value for a cursor, `undefined` becoming `null`. */
const readSortValue = (
  record: RecordDocument,
  path: string
): string | number | boolean | null => {
  const value =
    path === 'createdAt' || path === 'updatedAt'
      ? record[path]
      : getAtPath(record, path);

  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  return null;
};

/**
 * Builds the cursor of the page after `record`.
 *
 * @param record - Last record of the page.
 * @param sortKeys - Keys from {@link toMongoSortKeys}.
 */
export const encodeCursor = (
  record: RecordDocument,
  sortKeys: MongoSortKey[]
): string => {
  const payload: CursorPayload = {
    values: sortKeys
      .filter((sortKey) => sortKey.path !== '_id')
      .map((sortKey) => readSortValue(record, sortKey.path)),
    id: record._id.toHexString(),
  };

  return Buffer.from(JSON.stringify(payload)).toString('base64url');
};

/** Raises the error of a cursor that does not belong to this list. */
const invalidCursor = (): never => {
  throw new DatabaseError(
    'INVALID_ARGUMENTS',
    { field: 'cursor' },
    'The cursor does not match this list.'
  );
};

/**
 * Whether a cursor value is a scalar the sort key can be compared to. The
 * cursor comes from the client: an object would reach MongoDB as an operator.
 */
const isCursorValue = (
  value: unknown,
  sortKey: MongoSortKey | undefined
): boolean => {
  if (value === null) return true;
  if (sortKey?.isDate) {
    return typeof value === 'string' && !Number.isNaN(Date.parse(value));
  }

  return (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  );
};

/** Decodes a cursor and checks that it matches the sort keys. */
const decodeCursor = (
  cursor: string,
  sortKeys: MongoSortKey[]
): CursorPayload => {
  let payload: unknown;

  try {
    payload = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch {
    return invalidCursor();
  }

  if (
    !isPlainObject(payload) ||
    !Array.isArray(payload.values) ||
    typeof payload.id !== 'string' ||
    !isObjectIdString(payload.id) ||
    payload.values.length !== sortKeys.length - 1 ||
    !payload.values.every((value, index) =>
      isCursorValue(value, sortKeys[index])
    )
  ) {
    return invalidCursor();
  }

  return payload as CursorPayload;
};

/** Condition of the records equal to `value` on one key. */
const equalsCondition = (
  sortKey: MongoSortKey,
  value: unknown
): RecordFilter => ({ [sortKey.path]: value ?? null });

/**
 * Condition of the records strictly after `value` on one key. MongoDB sorts
 * `null` and missing values first: after a `null` in ascending order come the
 * non-null values; in descending order, nothing but other `null`s.
 */
const afterCondition = (
  sortKey: MongoSortKey,
  value: unknown
): RecordFilter | null => {
  if (sortKey.direction === 'asc') {
    return value === null
      ? { [sortKey.path]: { $ne: null } }
      : { [sortKey.path]: { $gt: value } };
  }

  return value === null
    ? null
    : {
        $or: [{ [sortKey.path]: { $lt: value } }, { [sortKey.path]: null }],
      };
};

/**
 * Condition selecting the records after a cursor (keyset pagination: no
 * `skip`, spec §6.4 #14).
 *
 * @param cursor - Cursor of the previous page.
 * @param sortKeys - Keys from {@link toMongoSortKeys}, `_id` last.
 */
export const getCursorCondition = (
  cursor: string,
  sortKeys: MongoSortKey[]
): RecordFilter => {
  const payload = decodeCursor(cursor, sortKeys);
  const values: unknown[] = [
    ...payload.values.map((value, index) =>
      sortKeys[index]?.isDate && typeof value === 'string'
        ? new Date(value)
        : value
    ),
    new Types.ObjectId(payload.id),
  ];

  const branches: RecordFilter[] = [];

  sortKeys.forEach((sortKey, index) => {
    const after = afterCondition(sortKey, values[index]);

    if (!after) return;

    const equalities = sortKeys
      .slice(0, index)
      .map((previousKey, previousIndex) =>
        equalsCondition(previousKey, values[previousIndex])
      );

    branches.push(equalities.length ? { $and: [...equalities, after] } : after);
  });

  return branches.length ? { $or: branches } : { _id: { $exists: false } };
};
