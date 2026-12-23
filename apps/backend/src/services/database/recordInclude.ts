import type {
  DatabaseIncludedRelationAPI,
  DatabaseRecordAPI,
} from '@intlayer/backend-contract/database';
import {
  DATABASE_LIMITS,
  DatabaseError,
  type FilterNode,
  type IncludeOptions,
  type IncludeRelationOptions,
  isPlainObject,
  type PlainObject,
  type PublicReadReferences,
  parseFilter,
  type RecordVariantChain,
  type WhereInput,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import type { Types } from 'mongoose';
import type { RecordDocument } from '@/types/database.types';
import {
  listRecords,
  loadServedVariants,
  type RecordOperationContext,
} from './databaseRecord.service';
import { filterToMongo, toRecordObjectId } from './filterToMongo';
import { toRecordAPI } from './recordRead';
import type { TableContext } from './tableContext';

/**
 * What the caller may read in an included table: checked before loading it.
 * The CMS and access keys check `databaseRecord:read`; the public token
 * applies `publicRead` (spec §10.2.6).
 */
export type IncludedTableAccess = {
  /** Records the caller may read, `null` for every record. */
  accessFilter: FilterNode | null;
  /** Shapes a loaded record (hidden fields removed). */
  shapeRecord: (record: DatabaseRecordAPI) => DatabaseRecordAPI;
  /**
   * Refuses a relation that filters, sorts, selects or follows a field of the
   * table the caller cannot read. Without it, every field is readable.
   */
  assertReadable?: (references: PublicReadReferences) => void;
};

/** Options of {@link loadIncludedRelations}. */
export type LoadIncludedRelationsInput = {
  operationContext: RecordOperationContext;
  context: TableContext;
  /** Parent records, as stored. */
  records: RecordDocument[];
  include: IncludeOptions | PlainObject | undefined;
  /** `get` loads inverse relations as pages; `list` as counts only. */
  mode: 'get' | 'list';
  locale?: Locale;
  fallbackLocale?: Locale;
  variant?: RecordVariantChain;
  /** Checks and scopes an included table. */
  resolveTableAccess: (table: string) => IncludedTableAccess;
};

/** Raises `INVALID_ARGUMENTS` for an `include` the table cannot serve. */
const invalidInclude = (table: string, message: string): never => {
  throw new DatabaseError(
    'INVALID_ARGUMENTS',
    { table, field: 'include' },
    message
  );
};

/** Options of one relation: `true` means the defaults. */
const toRelationOptions = (
  value: unknown,
  table: string,
  name: string
): IncludeRelationOptions => {
  if (value === true) return {};
  if (isPlainObject(value)) return value as IncludeRelationOptions;

  return invalidInclude(table, `include.${name} must be true or an object.`);
};

/** Ids held by a reference field: one id, or an array of ids. */
const getReferencedIds = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }

  return [];
};

/** Counts the relations of an `include`, nested ones included. */
const countRelations = (include: PlainObject, depth: number): number => {
  if (depth > DATABASE_LIMITS.maxIncludeDepth) return Number.POSITIVE_INFINITY;

  return Object.values(include).reduce<number>((total, value) => {
    const nested = isPlainObject(value) ? value.include : undefined;

    return (
      total +
      1 +
      (isPlainObject(nested) ? countRelations(nested, depth + 1) : 0)
    );
  }, 0);
};

/**
 * Checks the size of an `include` (spec §4.6): at most five relations and
 * two levels.
 *
 * @throws DatabaseError `INVALID_ARGUMENTS`.
 */
export const assertIncludeLimits = (
  table: string,
  include: PlainObject | undefined
): void => {
  if (!include) return;

  const relationCount = countRelations(include, 1);

  if (relationCount > DATABASE_LIMITS.maxIncludeRelations) {
    invalidInclude(
      table,
      `include loads at most ${DATABASE_LIMITS.maxIncludeRelations} relations on ${DATABASE_LIMITS.maxIncludeDepth} levels.`
    );
  }
};

/** Converts loaded records to their API form, with their own relations. */
const toIncludedRecords = async (
  input: LoadIncludedRelationsInput,
  targetContext: TableContext,
  records: RecordDocument[],
  options: IncludeRelationOptions,
  access: IncludedTableAccess,
  depth: number
): Promise<Map<string, DatabaseRecordAPI>> => {
  const table = targetContext.definition.name;
  const servedVariants = targetContext.definition.options.variants.enabled
    ? await loadServedVariants(
        input.operationContext.store,
        table,
        records,
        input.variant
      )
    : new Map<string, RecordDocument>();
  const nestedRelations = options.include
    ? await loadRelations(
        {
          ...input,
          context: targetContext,
          records,
          include: options.include,
          // A nested inverse relation of a list counts only
          mode: records.length > 1 ? 'list' : input.mode,
        },
        depth + 1
      )
    : new Map<string, Record<string, DatabaseIncludedRelationAPI>>();

  return new Map(
    records.map((record) => {
      const recordId = record._id.toHexString();
      const apiRecord = toRecordAPI(
        targetContext,
        record,
        servedVariants.get(recordId) ?? null,
        {
          locale: input.locale,
          fallbackLocale: input.fallbackLocale,
          select: options.select,
        }
      );
      const included = nestedRelations.get(recordId);

      return [
        recordId,
        access.shapeRecord(included ? { ...apiRecord, included } : apiRecord),
      ];
    })
  );
};

/** Loads the records of a table by id, within the caller's access. */
const findAccessibleRecords = async (
  input: LoadIncludedRelationsInput,
  table: string,
  ids: Types.ObjectId[],
  access: IncludedTableAccess
): Promise<RecordDocument[]> => {
  if (ids.length === 0) return [];

  const { store } = input.operationContext;

  return (await store.queryRecords(table, {
    filter: {
      $and: [
        { _id: { $in: ids } },
        ...(access.accessFilter ? [filterToMongo(access.accessFilter)] : []),
      ],
    },
    sort: { _id: 1 },
    limit: ids.length,
  })) as RecordDocument[];
};

/**
 * Reference fields of a table that the direct relations of an `include` follow.
 *
 * @param context - Table the `include` applies to.
 * @param include - Relations asked.
 */
export const getIncludedFields = (
  context: TableContext,
  include: IncludeOptions | PlainObject | undefined
): string[] => {
  const relations = context.definition.options.relations ?? {};

  return Object.keys(include ?? {}).flatMap((name) => {
    const relation = relations[name];

    return relation && !relation.table ? [relation.field] : [];
  });
};

/**
 * Loads the contexts of the tables an `include` reaches, by name: to resolve
 * their access, and to list their date fields in the response.
 *
 * @param operationContext - Tables of the scope.
 * @param tableContext - Table the `include` applies to.
 * @param include - Relations asked, nested ones included.
 */
export const loadIncludedTables = async (
  operationContext: RecordOperationContext,
  tableContext: TableContext,
  include: PlainObject | undefined,
  tables = new Map<string, TableContext>()
): Promise<Map<string, TableContext>> => {
  const relations = tableContext.definition.options.relations ?? {};

  for (const [name, options] of Object.entries(include ?? {})) {
    const relation = relations[name];

    if (!relation) continue;

    const targetTable =
      relation.table ??
      tableContext.analysis.fieldsByPath.get(relation.field)?.reference?.ref;

    if (!targetTable) continue;

    const targetContext = await operationContext.getTable(targetTable);

    tables.set(targetTable, targetContext);

    if (isPlainObject(options) && isPlainObject(options.include)) {
      await loadIncludedTables(
        operationContext,
        targetContext,
        options.include,
        tables
      );
    }
  }

  return tables;
};

/** Checks that the caller may read every field the options of a relation name. */
const assertRelationReadable = (
  access: IncludedTableAccess,
  targetContext: TableContext,
  options: IncludeRelationOptions,
  locale: Locale | undefined
): void =>
  access.assertReadable?.({
    filter: parseFilter(
      options.where as WhereInput | undefined,
      targetContext.analysis,
      { locale: locale ?? targetContext.locales.defaultLocale }
    ),
    orderBy: Object.keys(options.orderBy ?? {}),
    select: options.select,
    include: getIncludedFields(targetContext, options.include),
  });

/** Loads the relations of every record, by record id. */
const loadRelations = async (
  input: LoadIncludedRelationsInput,
  depth: number
): Promise<Map<string, Record<string, DatabaseIncludedRelationAPI>>> => {
  const { context, records, operationContext } = input;
  const table = context.definition.name;
  const include = (input.include ?? {}) as PlainObject;
  const relations = context.definition.options.relations ?? {};
  const result = new Map<string, Record<string, DatabaseIncludedRelationAPI>>(
    records.map((record) => [record._id.toHexString(), {}])
  );

  for (const [name, value] of Object.entries(include)) {
    const relation = relations[name];

    if (!relation) {
      invalidInclude(table, `"${name}" is not a relation of "${table}".`);
      continue;
    }

    const options = toRelationOptions(value, table, name);

    if (!relation.table) {
      // Direct relation: the reference field of this table
      const field = context.analysis.fieldsByPath.get(relation.field);
      const targetTable = field?.reference?.ref;

      if (!field || !targetTable) {
        invalidInclude(table, `"${relation.field}" is not a reference.`);
        continue;
      }

      const access = input.resolveTableAccess(targetTable);
      const targetContext = await operationContext.getTable(targetTable);

      assertRelationReadable(access, targetContext, options, input.locale);

      const ids = [
        ...new Set(
          records.flatMap((record) =>
            getReferencedIds(record.data[relation.field])
          )
        ),
      ].flatMap((id) => {
        const objectId = toRecordObjectId(id);

        return objectId ? [objectId] : [];
      });
      const loaded = await toIncludedRecords(
        input,
        targetContext,
        await findAccessibleRecords(input, targetTable, ids, access),
        options,
        access,
        depth
      );

      for (const record of records) {
        const value = record.data[relation.field];
        const relationsOfRecord = result.get(record._id.toHexString());

        if (!relationsOfRecord) continue;

        // An orphan reference reads `null`, and leaves an array
        relationsOfRecord[name] = field.reference?.many
          ? {
              kind: 'many',
              records: getReferencedIds(value).flatMap((id) => {
                const loadedRecord = loaded.get(id);

                return loadedRecord ? [loadedRecord] : [];
              }),
            }
          : {
              kind: 'one',
              record:
                typeof value === 'string' ? (loaded.get(value) ?? null) : null,
            };
      }
      continue;
    }

    // Inverse relation: the records of another table referencing this one
    const access = input.resolveTableAccess(relation.table);
    const targetContext = await operationContext.getTable(relation.table);

    assertRelationReadable(access, targetContext, options, input.locale);

    const targetField = targetContext.analysis.fieldsByPath.get(relation.field);
    const isArrayField = targetField?.kind === 'array';

    if (options.count || input.mode === 'list') {
      // The relation replaces a filter of `where` on the same field
      const { [relation.field]: _relationFilter, ...where } = (options.where ??
        {}) as PlainObject;
      const filter = parseFilter(where as WhereInput, targetContext.analysis, {
        locale: input.locale ?? targetContext.locales.defaultLocale,
      });
      const counts = await operationContext.store.countRecordsByReference(
        relation.table,
        relation.field,
        [...result.keys()],
        {
          $and: [
            filterToMongo(filter),
            ...(access.accessFilter
              ? [filterToMongo(access.accessFilter)]
              : []),
          ],
        }
      );

      for (const [recordId, relationsOfRecord] of result) {
        relationsOfRecord[name] = {
          kind: 'count',
          count: counts.get(recordId) ?? 0,
        };
      }
      continue;
    }

    for (const record of records) {
      const recordId = record._id.toHexString();
      const relationsOfRecord = result.get(recordId);

      if (!relationsOfRecord) continue;

      const where: WhereInput = {
        ...(options.where ?? {}),
        [relation.field]: isArrayField ? { has: recordId } : recordId,
      } as WhereInput;

      const page = await listRecords(operationContext, relation.table, {
        where,
        orderBy: options.orderBy,
        limit: Math.min(
          Math.max(
            options.limit ?? DATABASE_LIMITS.defaultInverseIncludeLimit,
            1
          ),
          DATABASE_LIMITS.maxInverseIncludeLimit
        ),
        locale: input.locale,
        fallbackLocale: input.fallbackLocale,
        select: options.select,
        variant: targetContext.definition.options.variants.enabled
          ? input.variant
          : undefined,
        include:
          depth < DATABASE_LIMITS.maxIncludeDepth ? options.include : undefined,
        accessFilter: access.accessFilter,
        resolveTableAccess: input.resolveTableAccess,
      });

      relationsOfRecord[name] = {
        kind: 'page',
        records: page.records.map(access.shapeRecord),
        cursor: page.cursor,
      };
    }
  }

  return result;
};

/**
 * Loads the relations asked by `include` for a page of records (spec §4.6):
 * one `in` query per direct relation for the whole page; inverse relations
 * as a page on `get`, as a count on `list`. Included records are read in the
 * same locale and variant, within the caller's access to their table.
 *
 * @param input - Parent table and records, `include`, read options.
 * @returns The relations of each record, by record id.
 * @throws DatabaseError `INVALID_ARGUMENTS` for an unknown relation or an
 * `include` beyond the limits.
 */
export const loadIncludedRelations = async (
  input: LoadIncludedRelationsInput
): Promise<Map<string, Record<string, DatabaseIncludedRelationAPI>>> => {
  const include = input.include as PlainObject | undefined;

  if (!include || Object.keys(include).length === 0) return new Map();

  assertIncludeLimits(input.context.definition.name, include);

  return loadRelations(input, 1);
};
