import type {
  DatabaseRecordAPI,
  DeletedCountResult,
  InsertRecordsResult,
  PublicDatabaseRoutes,
  RecordPageResult,
  RecordResult,
  RunBatchResult,
} from '@intlayer/backend-contract/database';
import {
  assertEndUserCanModify,
  assertPublicReadReferences,
  DatabaseError,
  isPlainObject,
  type PlainObject,
  type PublicCaller,
  type PublicReadScope,
  parseFilter,
  prepareEndUserInsert,
  type RecordVariantChain,
  resolvePublicReadScope,
  type StoredRecord,
  type TableAccessRules,
  toPublicRecord,
  type WhereInput,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import {
  DatabaseAuthModel,
  DatabasePublicTokenModel,
} from '@schemas/databaseAccess.schema';
import {
  type BatchOperationInput,
  deleteRecords as deleteStoredRecords,
  findRecordForWrite,
  getRecord as getStoredRecord,
  insertRecords as insertStoredRecords,
  listRecords,
  type RecordOperationContext,
  runBatch as runStoredBatch,
  updateRecord as updateStoredRecord,
} from '@services/database/databaseRecord.service';
import { loadScopeContext } from '@services/database/databaseScope';
import type { IncludedTableAccess } from '@services/database/recordInclude';
import {
  resolveServedSchema,
  SCHEMA_HASH_HEADER,
  toServedRecord,
  toStoredWrite,
} from '@services/database/schemaVersion';
import type { TableContext } from '@services/database/tableContext';
import {
  endUserTokenVerifier,
  readEndUserToken,
} from '@utils/auth/endUserToken';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  getDateFields,
  handleDatabaseRequest,
  parseQueryJson,
} from '@utils/database/databaseRequest';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { DatabaseScope } from '@/types/database.types';

/** Prefix of the public tokens (`rotatePublicToken`). */
const PUBLIC_TOKEN_PREFIX = 'ildb_';

/** What a public request may do, resolved from its tokens (spec §10.2.6). */
type PublicRequestContext = {
  scope: DatabaseScope;
  caller: PublicCaller;
  operationContext: RecordOperationContext;
};

/** Raises `UNAUTHORIZED`: missing or refused token. */
const unauthorized = (reason: string): never => {
  throw new DatabaseError('UNAUTHORIZED', { reason }, reason);
};

/**
 * Resolves a public request (spec §10.2.6, §10.2.8): the public token gives
 * the project and the environment; an end-user token, verified against the
 * issuers of `database.auth`, gives the caller. Neither carries a role: only
 * `publicRead` and the `owner` rule apply.
 *
 * @throws DatabaseError `UNAUTHORIZED` for a missing, unknown or refused token.
 */
const getPublicRequestContext = async (
  request: FastifyRequest
): Promise<PublicRequestContext> => {
  const authorization = request.headers.authorization;
  const token = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : undefined;

  if (!token?.startsWith(PUBLIC_TOKEN_PREFIX)) {
    return unauthorized('A public token is required.');
  }

  const publicToken = await DatabasePublicTokenModel.findOne({ token }).lean();

  if (!publicToken) return unauthorized('Unknown public token.');

  const scopeContext = await loadScopeContext(
    publicToken.projectId,
    publicToken.environmentId
  );
  const { scope } = scopeContext;
  const endUserToken = readEndUserToken(request.headers);
  let caller: PublicCaller = { kind: 'anonymous' };

  if (endUserToken) {
    const auth = await DatabaseAuthModel.findOne({
      projectId: scope.projectId,
      environmentId: scope.environmentId,
    }).lean();
    const verification = await endUserTokenVerifier.verify(
      endUserToken,
      auth?.jwt ?? []
    );

    if (verification.status === 'rejected') {
      return unauthorized(`End-user token refused (${verification.reason}).`);
    }

    caller = { kind: 'endUser', subject: verification.endUser.subject };
  }

  return {
    scope,
    caller,
    operationContext: scopeContext.createOperationContext({
      kind: 'endUser',
      id: caller.kind === 'endUser' ? caller.subject : 'anonymous',
    }),
  };
};

/** Access rules stored with the options of a table. */
const getAccessRules = (context: TableContext): TableAccessRules => ({
  publicRead: context.definition.options.publicRead,
  owner: context.definition.options.owner,
});

/** Shapes a record of the API for a public route. */
const toPublicRecordAPI = (
  record: DatabaseRecordAPI,
  scope: PublicReadScope
): DatabaseRecordAPI =>
  toPublicRecord(
    record as unknown as StoredRecord,
    scope
  ) as unknown as DatabaseRecordAPI;

/**
 * Access to a table reached by `include` with the public token: its own
 * `publicRead` (or `owner` rule) applies, so a relation never opens a
 * private table nor a hidden field (spec §4.6, §10.2.6).
 */
const createPublicTableAccess =
  (
    caller: PublicCaller,
    tables: Map<string, TableContext>,
    locale: Locale | undefined
  ) =>
  (table: string): IncludedTableAccess => {
    const tableContext = tables.get(table);

    if (!tableContext) {
      throw new DatabaseError(
        'TABLE_NOT_PUBLIC',
        { table },
        `"${table}" is not readable with the public token.`
      );
    }

    const readScope = resolvePublicReadScope({
      table,
      rules: getAccessRules(tableContext),
      caller,
      analysis: tableContext.analysis,
      locale: locale ?? tableContext.locales.defaultLocale,
    });

    return {
      accessFilter: readScope.filter,
      shapeRecord: (record) => toPublicRecordAPI(record, readScope),
    };
  };

/**
 * Loads the contexts of the tables an `include` reaches, so that their
 * access is resolved synchronously while the relations load.
 */
const loadIncludedTables = async (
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

/** Reference fields of the direct relations an `include` follows. */
const getIncludedFields = (
  tableContext: TableContext,
  include: PlainObject | undefined
): string[] => {
  const relations = tableContext.definition.options.relations ?? {};

  return Object.keys(include ?? {}).flatMap((name) => {
    const relation = relations[name];

    return relation && !relation.table ? [relation.field] : [];
  });
};

/** Query of a public list, sent as JSON in `?query=`. */
type PublicListQuery = {
  where?: WhereInput;
  orderBy?: Record<string, 'asc' | 'desc'>;
  limit?: number;
  cursor?: string;
  locale?: Locale;
  fallbackLocale?: Locale;
  select?: string[];
  variant?: RecordVariantChain;
  include?: PlainObject;
};

/** Lists the records of a table the caller may read (spec §10.2.6). */
export const queryPublicRecords = async (
  request: ContractRequest<PublicDatabaseRoutes['queryPublicRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { caller, operationContext } = await getPublicRequestContext(request);
    const { table } = request.params;
    const query =
      parseQueryJson<PublicListQuery>('query', request.query.query) ?? {};
    const tableContext = await operationContext.getTable(table);
    const locale = query.locale ?? tableContext.locales.defaultLocale;
    const readScope = resolvePublicReadScope({
      table,
      rules: getAccessRules(tableContext),
      caller,
      analysis: tableContext.analysis,
      where: query.where,
      locale,
    });

    assertPublicReadReferences(readScope, {
      filter: parseFilter(query.where, tableContext.analysis, { locale }),
      orderBy: Object.keys(query.orderBy ?? {}),
      select: query.select,
      include: getIncludedFields(tableContext, query.include),
    });

    const page = await listRecords(operationContext, table, {
      where: query.where,
      orderBy: query.orderBy,
      limit: query.limit,
      cursor: query.cursor,
      locale: query.locale,
      fallbackLocale: query.fallbackLocale,
      select: query.select,
      variant: query.variant,
      include: query.include,
      accessFilter: readScope.filter,
      resolveTableAccess: createPublicTableAccess(
        caller,
        await loadIncludedTables(operationContext, tableContext, query.include),
        query.locale
      ),
    });

    reply.send(
      formatResponse<RecordPageResult['data']>({
        data: {
          records: page.records.map((record) =>
            toPublicRecordAPI(
              toServedRecord(
                resolveServedSchema(
                  tableContext,
                  request.headers[SCHEMA_HASH_HEADER]
                ),
                record,
                Boolean(query.locale)
              ),
              readScope
            )
          ),
          cursor: page.cursor,
          dateFields: getDateFields(tableContext),
        },
      })
    );
  });

/** Gets one record the caller may read; another one does not exist (404). */
export const getPublicRecord = async (
  request: ContractRequest<PublicDatabaseRoutes['getPublicRecord']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { caller, operationContext } = await getPublicRequestContext(request);
    const { table, recordId } = request.params;
    const query = request.query;
    const tableContext = await operationContext.getTable(table);
    const select = query.select?.split(',').filter(Boolean);
    const readScope = resolvePublicReadScope({
      table,
      rules: getAccessRules(tableContext),
      caller,
      analysis: tableContext.analysis,
      locale: query.locale ?? tableContext.locales.defaultLocale,
    });

    const include = parseQueryJson<PlainObject>('include', query.include);

    assertPublicReadReferences(readScope, {
      select,
      include: getIncludedFields(tableContext, include),
    });

    const record = await getStoredRecord(operationContext, table, recordId, {
      locale: query.locale,
      fallbackLocale: query.fallbackLocale,
      select,
      variant: parseQueryJson<RecordVariantChain>('variant', query.variant),
      include,
      accessFilter: readScope.filter,
      resolveTableAccess: createPublicTableAccess(
        caller,
        await loadIncludedTables(operationContext, tableContext, include),
        query.locale
      ),
    });

    reply.send(
      formatResponse<RecordResult['data']>({
        data: {
          record: toPublicRecordAPI(
            toServedRecord(
              resolveServedSchema(
                tableContext,
                request.headers[SCHEMA_HASH_HEADER]
              ),
              record,
              Boolean(query.locale)
            ),
            readScope
          ),
          dateFields: getDateFields(tableContext),
        },
      })
    );
  });

/** Inserts records owned by the end user (spec §9.7). */
export const insertOwnedRecords = async (
  request: ContractRequest<PublicDatabaseRoutes['insertOwnedRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { caller, operationContext } = await getPublicRequestContext(request);
    const { table } = request.params;
    const tableContext = await operationContext.getTable(table);
    const rules = getAccessRules(tableContext);
    const served = resolveServedSchema(
      tableContext,
      request.headers[SCHEMA_HASH_HEADER]
    );
    const records = request.body.records.map((record) =>
      prepareEndUserInsert(
        { table, rules, caller },
        toStoredWrite(served, record as PlainObject, 'insert')
      )
    );
    const ids = await insertStoredRecords(
      operationContext,
      table,
      records,
      request.body.options ?? {}
    );

    reply.send(formatResponse<InsertRecordsResult['data']>({ data: { ids } }));
  });

/** Updates a record owned by the end user. */
export const updateOwnedRecord = async (
  request: ContractRequest<PublicDatabaseRoutes['updateOwnedRecord']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { caller, operationContext } = await getPublicRequestContext(request);
    const { table, recordId } = request.params;
    const { options = {} } = request.body;
    const { context: tableContext, record } = await findRecordForWrite(
      operationContext,
      table,
      recordId
    );
    const served = resolveServedSchema(
      tableContext,
      request.headers[SCHEMA_HASH_HEADER]
    );
    const patch = toStoredWrite(
      served,
      request.body.patch as PlainObject,
      'patch'
    );

    assertEndUserCanModify(
      { table, rules: getAccessRules(tableContext), caller },
      'update',
      { _id: recordId, data: record.data },
      patch as PlainObject
    );

    // Written against the version read: the owner cannot change in between
    const updated = await updateStoredRecord(
      operationContext,
      table,
      recordId,
      patch as PlainObject,
      {
        ...options,
        expectedUpdatedAt:
          options.expectedUpdatedAt ?? record.updatedAt.toISOString(),
      }
    );

    reply.send(
      formatResponse<RecordResult['data']>({
        data: {
          record: toServedRecord(served, updated, Boolean(options.locale)),
          dateFields: getDateFields(tableContext),
        },
      })
    );
  });

/** Deletes a record owned by the end user. */
export const deleteOwnedRecord = async (
  request: ContractRequest<PublicDatabaseRoutes['deleteOwnedRecord']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { caller, operationContext } = await getPublicRequestContext(request);
    const { table, recordId } = request.params;
    const { context: tableContext, record } = await findRecordForWrite(
      operationContext,
      table,
      recordId
    );

    assertEndUserCanModify(
      { table, rules: getAccessRules(tableContext), caller },
      'delete',
      { _id: recordId, data: record.data }
    );

    const deleted = await deleteStoredRecords(operationContext, table, [
      recordId,
    ]);

    reply.send(
      formatResponse<DeletedCountResult['data']>({ data: { deleted } })
    );
  });

/**
 * Runs atomic writes of an end user: each operation is checked against the
 * `owner` rule of its table. An operation on a record inserted by the same
 * batch is owned by construction.
 */
export const runOwnedBatch = async (
  request: ContractRequest<PublicDatabaseRoutes['runOwnedBatch']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { caller, operationContext } = await getPublicRequestContext(request);
    const operations = request.body.operations as BatchOperationInput[];
    const checkedOperations: BatchOperationInput[] = [];

    for (const operation of operations) {
      const tableContext = await operationContext.getTable(operation.table);
      const input = {
        table: operation.table,
        rules: getAccessRules(tableContext),
        caller,
      };

      if (operation.type === 'insert') {
        checkedOperations.push({
          ...operation,
          data: prepareEndUserInsert(input, operation.data as PlainObject),
        });
        continue;
      }

      const isPlaceholder = operation.recordId.startsWith('intlayer:');
      const owner = input.rules.owner;
      const record = isPlaceholder
        ? {
            _id: operation.recordId,
            data:
              owner && caller.kind === 'endUser'
                ? { [owner.field]: caller.subject }
                : {},
          }
        : await findRecordForWrite(
            operationContext,
            operation.table,
            operation.recordId
          ).then(({ record: stored }) => ({
            _id: operation.recordId,
            data: stored.data,
          }));

      assertEndUserCanModify(
        input,
        operation.type,
        record,
        operation.type === 'update'
          ? (operation.patch as PlainObject)
          : undefined
      );
      checkedOperations.push(operation);
    }

    const { results, tables } = await runStoredBatch(
      operationContext,
      checkedOperations
    );

    reply.send(
      formatResponse<RunBatchResult['data']>({
        data: {
          results,
          dateFields: getDateFields(...tables),
        },
      })
    );
  });
