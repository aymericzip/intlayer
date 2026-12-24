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
import {
  getIncludedFields,
  type IncludedTableAccess,
  loadIncludedTables,
} from '@services/database/recordInclude';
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
import { verifyPublicBrowserTokenScope } from '@utils/crypto/publicBrowserToken';
import {
  getDateFields,
  handleDatabaseRequest,
  parseQueryJson,
} from '@utils/database/databaseRequest';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Types } from 'mongoose';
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

/** Project and environment (`null` for production) a public token opens. */
type PublicTokenTarget = {
  projectId: Types.ObjectId | string;
  environmentId: Types.ObjectId | null;
};

/**
 * Resolves the token of a public request: the `ildb_` token of an environment,
 * or the browser token `createDB()` gets for the `clientId` of the project,
 * which only opens the production environment.
 *
 * @param token - Bearer token of the request.
 * @throws DatabaseError `UNAUTHORIZED` for a missing, unknown or refused token.
 */
const resolvePublicToken = async (
  token: string | undefined
): Promise<PublicTokenTarget> => {
  if (token?.startsWith(PUBLIC_TOKEN_PREFIX)) {
    const publicToken = await DatabasePublicTokenModel.findOne({
      token,
    }).lean();

    return publicToken ?? unauthorized('Unknown public token.');
  }

  const browserToken = verifyPublicBrowserTokenScope(
    token,
    'databaseRecord:read'
  );

  return browserToken
    ? { projectId: browserToken.projectId, environmentId: null }
    : unauthorized('A public token is required.');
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

  const { projectId, environmentId } = await resolvePublicToken(token);
  const scopeContext = await loadScopeContext(projectId, environmentId);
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

/** Shapes a record its owner just wrote: every field, without the authors. */
const toOwnedRecordAPI = (record: DatabaseRecordAPI): DatabaseRecordAPI =>
  toPublicRecordAPI(record, {
    filter: null,
    queryableFields: null,
    isOwnRecord: () => true,
    publicFields: null,
  });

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
      assertReadable: (references) =>
        assertPublicReadReferences(readScope, references),
    };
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

    const includedTables = await loadIncludedTables(
      operationContext,
      tableContext,
      query.include
    );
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
        includedTables,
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
          dateFields: getDateFields(tableContext, ...includedTables.values()),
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

    const includedTables = await loadIncludedTables(
      operationContext,
      tableContext,
      include
    );
    const record = await getStoredRecord(operationContext, table, recordId, {
      locale: query.locale,
      fallbackLocale: query.fallbackLocale,
      select,
      variant: parseQueryJson<RecordVariantChain>('variant', query.variant),
      include,
      accessFilter: readScope.filter,
      resolveTableAccess: createPublicTableAccess(
        caller,
        includedTables,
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
          dateFields: getDateFields(tableContext, ...includedTables.values()),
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
          record: toOwnedRecordAPI(
            toServedRecord(served, updated, Boolean(options.locale))
          ),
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
          results: results.map((result) =>
            result.type === 'update'
              ? {
                  ...result,
                  record: toOwnedRecordAPI(result.record as DatabaseRecordAPI),
                }
              : result
          ),
          dateFields: getDateFields(...tables),
        },
      })
    );
  });
