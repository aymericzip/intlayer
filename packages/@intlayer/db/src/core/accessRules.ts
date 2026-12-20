import type {
  DatabaseAuthConfig,
  DatabaseJwtConfig,
  DatabaseOwnerConfig,
  DatabaseOwnerOperation,
  DatabaseTableConfig,
} from '@intlayer/types/config';
import type { StoredRecord } from './adapter';
import { DatabaseError } from './DatabaseError';
import {
  type FilterNode,
  parseFilter,
  SYSTEM_FIELDS,
  type WhereInput,
} from './filters';
import type { TableSchemaAnalysis } from './jsonSchema';
import { isPlainObject, type PlainObject } from './paths';

/**
 * `publicRead` in its explicit form (spec §10.2.6): `false`, or what the
 * public token reads. `true` is a shorthand for `{}`: every record, every
 * field.
 */
export type NormalizedPublicRead =
  | false
  | {
      where?: WhereInput;
      fields?: string[];
    };

/** `owner` in its explicit form (spec §9.7). */
export type NormalizedOwnerRule = {
  field: string;
  allow: DatabaseOwnerOperation[];
  writableFields: string[];
};

/** Access rules of a table, as stored with its options. */
export type TableAccessRules = {
  publicRead: NormalizedPublicRead;
  owner: NormalizedOwnerRule | null;
};

/** Who calls a public database route: a visitor, or an end user with a token. */
export type PublicCaller =
  | { kind: 'anonymous' }
  | {
      kind: 'endUser';
      /** `sub` claim of the verified token. */
      subject: string;
    };

/**
 * Expands `publicRead` into its explicit form.
 *
 * @param publicRead - Option as declared in `database.tables`.
 */
export const normalizePublicRead = (
  publicRead: DatabaseTableConfig['publicRead'] = false
): NormalizedPublicRead => {
  if (publicRead === false) return false;
  if (publicRead === true) return {};

  return {
    ...(publicRead.where ? { where: publicRead.where as WhereInput } : {}),
    ...(publicRead.fields ? { fields: [...publicRead.fields] } : {}),
  };
};

/**
 * Expands `owner` into its explicit form, `null` without a rule.
 *
 * @param owner - Option as declared in `database.tables`.
 */
export const normalizeOwnerRule = (
  owner?: DatabaseOwnerConfig
): NormalizedOwnerRule | null =>
  owner
    ? {
        field: owner.field,
        allow: [...new Set(owner.allow)],
        writableFields: [...(owner.writableFields ?? [])],
      }
    : null;

/**
 * Lists the trusted issuers of `database.auth`, empty without it.
 *
 * @param auth - Section as declared in the configuration.
 */
export const normalizeDatabaseAuth = (
  auth?: DatabaseAuthConfig
): DatabaseJwtConfig[] =>
  auth
    ? (Array.isArray(auth.jwt) ? auth.jwt : [auth.jwt]).map(
        ({ jwksURL, issuer, audience }) => ({ jwksURL, issuer, audience })
      )
    : [];

/** Top-level field of a dotted or array path (`seo.title`, `items[].label`). */
const getRootField = (path: string): string => path.split(/[.[]/, 1)[0] ?? '';

/** Condition `field = subject`, the filter of the records of an end user. */
const createOwnerCondition = (field: string, subject: string): FilterNode => ({
  type: 'condition',
  field,
  operator: 'eq',
  value: subject,
  kind: 'string',
});

/**
 * Joins filters with `and`, skipping the empty ones.
 *
 * @param filters - Filters to join; `null` means "no condition".
 * @returns The joined filter, `null` when every filter is empty.
 */
export const combineFilters = (
  ...filters: (FilterNode | null)[]
): FilterNode | null => {
  const conditions = filters.filter(
    (filter): filter is FilterNode => filter !== null
  );

  if (conditions.length === 0) return null;
  if (conditions.length === 1) return conditions[0] ?? null;

  return { type: 'and', conditions };
};

/**
 * Lists the fields a filter tree names, in order, duplicates included.
 *
 * @param filter - Parsed filter, `null` for none.
 */
export const collectFilterFields = (filter: FilterNode | null): string[] => {
  if (!filter) return [];
  if (filter.type === 'condition') return [filter.field];

  return filter.conditions.flatMap(collectFilterFields);
};

/** Whether a `where` clause pins the owner field to the caller, at top level. */
const pinsOwnerField = (
  where: WhereInput | undefined,
  field: string,
  subject: string
): boolean => {
  const value = where?.[field];

  return value === subject || (isPlainObject(value) && value.eq === subject);
};

/**
 * What a public read may reach, resolved from the table rules and the caller
 * (spec §9.7, §10.2.6).
 */
export type PublicReadScope = {
  /** Filter to join with `and` to the request's own filter; `null`: none. */
  filter: FilterNode | null;
  /** Top-level fields the request may filter, sort and select on; `null`: all. */
  queryableFields: Set<string> | null;
  /** Whether the record belongs to the caller: every field is then visible. */
  isOwnRecord: (record: Pick<StoredRecord, 'data'>) => boolean;
  /** Top-level fields returned for a record of another user; `null`: all. */
  publicFields: string[] | null;
};

/** Input of {@link resolvePublicReadScope}. */
export type ResolvePublicReadScopeInput = {
  table: string;
  rules: TableAccessRules;
  caller: PublicCaller;
  analysis: TableSchemaAnalysis;
  /** `where` of the request, before parsing. */
  where?: WhereInput;
  /** Locale of the request, for the filter parser. */
  locale: string;
};

/**
 * Resolves the records and fields a public read may reach.
 *
 * - A `where` that pins the owner field to the caller (`{ ownerId: sub }`)
 *   reads the caller's records only, with every field.
 * - Otherwise, the public records (`publicRead.where`) plus the caller's own
 *   records; filters, sorts and selections are limited to `publicRead.fields`
 *   so that no hidden value can be guessed through a filter.
 *
 * @param input - Table, rules, caller, schema and request filter.
 * @throws DatabaseError `UNAUTHORIZED` for a visitor on a table only its
 * owners read, `TABLE_NOT_PUBLIC` when neither rule opens the table.
 */
export const resolvePublicReadScope = (
  input: ResolvePublicReadScopeInput
): PublicReadScope => {
  const { table, rules, caller } = input;
  const owner = rules.owner?.allow.includes('read') ? rules.owner : null;
  const subject = caller.kind === 'endUser' ? caller.subject : undefined;
  const ownerField = owner?.field;

  const isOwnRecord = (record: Pick<StoredRecord, 'data'>): boolean =>
    ownerField !== undefined &&
    subject !== undefined &&
    record.data[ownerField] === subject;

  const ownScope: PublicReadScope | null =
    ownerField !== undefined && subject !== undefined
      ? {
          filter: createOwnerCondition(ownerField, subject),
          queryableFields: null,
          isOwnRecord,
          publicFields: null,
        }
      : null;

  if (
    ownScope &&
    ownerField !== undefined &&
    subject !== undefined &&
    pinsOwnerField(input.where, ownerField, subject)
  ) {
    return ownScope;
  }

  if (rules.publicRead === false) {
    if (ownScope) return ownScope;

    if (owner) {
      throw new DatabaseError(
        'UNAUTHORIZED',
        { table },
        `Reading "${table}" needs an end-user token.`
      );
    }

    throw new DatabaseError(
      'TABLE_NOT_PUBLIC',
      { table },
      `"${table}" is not readable with the public token.`
    );
  }

  const publicFilter = rules.publicRead.where
    ? parseFilter(rules.publicRead.where, input.analysis, {
        locale: input.locale,
      })
    : null;
  const publicFields = rules.publicRead.fields ?? null;

  return {
    // Without a public filter every record is public: the owner's are too
    filter:
      publicFilter && ownScope?.filter
        ? { type: 'or', conditions: [publicFilter, ownScope.filter] }
        : publicFilter,
    queryableFields: publicFields
      ? new Set([...publicFields, ...Object.keys(SYSTEM_FIELDS)])
      : null,
    isOwnRecord,
    publicFields,
  };
};

/** Fields a public read refers to, other than through its filter. */
export type PublicReadReferences = {
  /** Parsed `where` of the request. */
  filter?: FilterNode | null;
  /** Keys of `orderBy`. */
  orderBy?: string[];
  /** Paths of `select`. */
  select?: string[];
  /** Reference fields followed by `include` (direct relations). */
  include?: string[];
};

/**
 * Refuses a public read that filters, sorts, selects or follows a field the
 * public token does not read.
 *
 * @param scope - Scope from {@link resolvePublicReadScope}.
 * @param references - Fields named by the request.
 * @throws DatabaseError `INVALID_ARGUMENTS` naming the first hidden field.
 */
export const assertPublicReadReferences = (
  scope: PublicReadScope,
  references: PublicReadReferences
): void => {
  const { queryableFields } = scope;

  if (!queryableFields) return;

  const referencedFields = [
    ...collectFilterFields(references.filter ?? null),
    ...(references.orderBy ?? []),
    ...(references.select ?? []),
    ...(references.include ?? []),
  ];

  for (const path of referencedFields) {
    if (!queryableFields.has(getRootField(path))) {
      throw new DatabaseError(
        'INVALID_ARGUMENTS',
        { field: path },
        `"${path}" is not readable with the public token.`
      );
    }
  }
};

/**
 * Shapes a record for a public route: another user's record keeps its public
 * fields only, without translation states; authors (`createdBy`,
 * `updatedBy`) never leave, since they carry user ids. Relations loaded by
 * `include` are shaped by the caller, with the scope of their own table.
 *
 * @param record - Record read by the adapter.
 * @param scope - Scope from {@link resolvePublicReadScope}.
 */
export const toPublicRecord = (
  record: StoredRecord,
  scope: PublicReadScope
): StoredRecord => {
  const {
    createdBy: _createdBy,
    updatedBy: _updatedBy,
    ...recordWithoutAuthors
  } = record;

  if (scope.isOwnRecord(record)) return recordWithoutAuthors;

  const {
    translations: _translations,
    translationStatuses: _translationStatuses,
    ...publicRecord
  } = recordWithoutAuthors;

  if (!scope.publicFields) return publicRecord;

  const visibleFields = new Set(scope.publicFields);

  return {
    ...publicRecord,
    data: Object.fromEntries(
      Object.entries(record.data).filter(([field]) => visibleFields.has(field))
    ),
  };
};

/** Owner rule of a table allowing an operation to the caller. */
const getAllowedOwnerRule = (
  table: string,
  rules: TableAccessRules,
  caller: PublicCaller,
  operation: DatabaseOwnerOperation
): { owner: NormalizedOwnerRule; subject: string } => {
  if (caller.kind !== 'endUser') {
    throw new DatabaseError(
      'UNAUTHORIZED',
      { table, operation },
      `Writing to "${table}" needs an end-user token.`
    );
  }

  if (!rules.owner?.allow.includes(operation)) {
    throw new DatabaseError(
      'PERMISSION_DENIED',
      { table, operation },
      `End users cannot ${operation} records of "${table}".`
    );
  }

  return { owner: rules.owner, subject: caller.subject };
};

/** Refuses written fields outside `writableFields` (the owner field included). */
const assertWritableFields = (
  table: string,
  owner: NormalizedOwnerRule,
  data: PlainObject
): void => {
  const writableFields = new Set(owner.writableFields);

  for (const path of Object.keys(data)) {
    const field = getRootField(path);

    if (field === owner.field || !writableFields.has(field)) {
      throw new DatabaseError(
        'PERMISSION_DENIED',
        { table, field: path },
        `End users cannot write "${path}" of "${table}".`
      );
    }
  }
};

/** Input of the end-user write checks. */
export type EndUserWriteInput = {
  table: string;
  rules: TableAccessRules;
  caller: PublicCaller;
};

/**
 * Checks an insertion by an end user and sets its owner.
 *
 * @param input - Table, rules and caller.
 * @param data - Record received.
 * @returns The record to insert, owner field set to the caller.
 * @throws DatabaseError `UNAUTHORIZED` without token, `PERMISSION_DENIED`
 * when the rule forbids it or a field is not writable.
 */
export const prepareEndUserInsert = (
  input: EndUserWriteInput,
  data: PlainObject
): PlainObject => {
  const { owner, subject } = getAllowedOwnerRule(
    input.table,
    input.rules,
    input.caller,
    'insert'
  );

  assertWritableFields(input.table, owner, data);

  return { ...data, [owner.field]: subject };
};

/**
 * Checks an update or a deletion by an end user, against the record as
 * stored. The backend then writes with `expectedUpdatedAt` set to the
 * `updatedAt` it read, so the ownership cannot change in between.
 *
 * @param input - Table, rules and caller.
 * @param operation - `update` or `delete`.
 * @param record - Stored record, `null` when missing.
 * @param patch - Patch of an update.
 * @throws DatabaseError `RECORD_NOT_FOUND` for a missing record or one of
 * another user (it does not exist for the caller), `UNAUTHORIZED` or
 * `PERMISSION_DENIED` as {@link prepareEndUserInsert}.
 */
export const assertEndUserCanModify = (
  input: EndUserWriteInput,
  operation: 'update' | 'delete',
  record: Pick<StoredRecord, '_id' | 'data'> | null,
  patch?: PlainObject
): void => {
  const { owner, subject } = getAllowedOwnerRule(
    input.table,
    input.rules,
    input.caller,
    operation
  );

  if (!record || record.data[owner.field] !== subject) {
    throw new DatabaseError('RECORD_NOT_FOUND', {
      table: input.table,
      ...(record ? { id: record._id } : {}),
    });
  }

  if (patch) assertWritableFields(input.table, owner, patch);
};
