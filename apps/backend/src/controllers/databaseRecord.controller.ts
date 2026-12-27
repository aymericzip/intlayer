import type {
  DatabaseRoutes,
  DeletedCountResult,
  DeleteRecordVariantResult,
  ExportRecordsResult,
  GetRecordReferencesResult,
  GetRecordVariantsResult,
  GetTableVariantsResult,
  InsertRecordsResult,
  JobResult,
  RecordPageResult,
  RecordResult,
  RunBatchResult,
  TranslateRecordsResult,
  UpsertRecordVariantResult,
} from '@intlayer/backend-contract/database';
import type { UndoAPI } from '@intlayer/backend-contract/responseData';
import {
  DatabaseError,
  type PlainObject,
  type RecordVariantChain,
  type WhereInput,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { recordFinishedJob } from '@services/database/databaseJob.service';
import {
  type BatchOperationInput,
  type RecordOperationContext,
  deleteRecords as deleteStoredRecords,
  deleteRecordVariant as deleteStoredVariant,
  exportRecords as exportStoredRecords,
  findRecordForWrite,
  getIncomingReferenceGroups,
  getRecord as getStoredRecord,
  importRecords as importStoredRecords,
  insertRecords as insertStoredRecords,
  listRecords,
  listRecordVariants,
  promoteRecordVariant as promoteStoredVariant,
  runBatch as runStoredBatch,
  runTableVariantAction as runStoredTableVariantAction,
  updateRecord as updateStoredRecord,
  upsertRecordVariant as upsertStoredVariant,
} from '@services/database/databaseRecord.service';
import { estimateTranslation } from '@services/database/databaseTranslation.service';
import {
  assertAllowedWriteLocales,
  isTranslationOnlyPatch,
} from '@services/database/recordData';
import {
  type IncludedTableAccess,
  loadIncludedTables,
} from '@services/database/recordInclude';
import { toVariantAPI } from '@services/database/recordRead';
import {
  scheduleAutoFill,
  startRecordTranslationJob,
} from '@services/database/recordTranslationWorker';
import {
  resolveServedSchema,
  SCHEMA_HASH_HEADER,
  toServedRecord,
  toStoredWrite,
} from '@services/database/schemaVersion';
import type { TableContext } from '@services/database/tableContext';
import { saveDeletedItem } from '@services/deletedItem.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  type DatabaseRequestContext,
  getDatabaseRequestContext,
  getDateFields,
  parseQueryJson,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { GenericError } from '@utils/errors';
import { mapDatabaseJobToAPI } from '@utils/mapper/database';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply } from 'fastify';
import { t } from 'fastify-intlayer';

/**
 * Access to a table reached by `include`: reading it needs its own
 * `databaseRecord:read` (spec §10.2.4).
 */
const createIncludedTableAccess =
  (context: DatabaseRequestContext) =>
  (table: string): IncludedTableAccess => {
    context.assertPermission('databaseRecord:read', { table });

    return { accessFilter: null, shapeRecord: (record) => record };
  };

/** Locales the session may write, `null` when unrestricted. */
const getAllowedLocales = (context: DatabaseRequestContext): Locale[] | null =>
  context.session.allowedLocales ?? null;

/**
 * Checks a write of record content: the permission (a reviewer may write
 * translations only) and the locales of the member (spec §10.2.3, §10.2.4).
 */
const assertContentWrite = (
  context: DatabaseRequestContext,
  tableContext: TableContext,
  input: PlainObject,
  options: {
    locale?: Locale;
    /** Source locale of the written record; absent for a new record. */
    sourceLocale?: Locale;
    recordId?: string;
    /** The write creates content (a variant), never translation-only. */
    createsContent?: boolean;
  }
): void => {
  const sourceLocale =
    options.sourceLocale ?? options.locale ?? context.locales.defaultLocale;

  context.assertPermission('databaseRecord:write', {
    table: tableContext.definition.name,
    ...(options.recordId ? { recordId: options.recordId } : {}),
    targetTranslationsOnly:
      options.sourceLocale && !options.createsContent
        ? isTranslationOnlyPatch(
            tableContext,
            input,
            options.locale,
            sourceLocale
          )
        : false,
  });
  assertAllowedWriteLocales(
    tableContext,
    input,
    options.locale ?? sourceLocale,
    getAllowedLocales(context)
  );
};

/** Lists the records of a table. */
export const queryRecords = async (
  request: ContractRequest<DatabaseRoutes['queryRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseRecord:read', { table });

    const operationContext = context.createOperationContext();
    const tableContext = await operationContext.getTable(table);
    const served = resolveServedSchema(
      tableContext,
      request.headers[SCHEMA_HASH_HEADER]
    );
    const page = await listRecords(operationContext, table, {
      ...request.body,
      where: request.body.where as WhereInput | undefined,
      variant: request.body.variant as RecordVariantChain | undefined,
      resolveTableAccess: createIncludedTableAccess(context),
    });
    const includedTables = await loadIncludedTables(
      operationContext,
      tableContext,
      request.body.include as PlainObject | undefined
    );

    reply.send(
      formatResponse<RecordPageResult['data']>({
        data: {
          ...page,
          records: page.records.map((record) =>
            toServedRecord(served, record, Boolean(request.body.locale))
          ),
          dateFields: getDateFields(tableContext, ...includedTables.values()),
        },
      })
    );
  });

/** Gets one record. */
export const getRecord = async (
  request: ContractRequest<DatabaseRoutes['getRecord']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId } = request.params;
    const query = request.query;

    context.assertPermission('databaseRecord:read', { table, recordId });

    const operationContext = context.createOperationContext();
    const tableContext = await operationContext.getTable(table);
    const served = resolveServedSchema(
      tableContext,
      request.headers[SCHEMA_HASH_HEADER]
    );
    const include = parseQueryJson<PlainObject>('include', query.include);
    const storedRecord = await getStoredRecord(
      operationContext,
      table,
      recordId,
      {
        locale: query.locale,
        fallbackLocale: query.fallbackLocale,
        select: query.select?.split(',').filter(Boolean),
        withTranslationStatus: query.withTranslationStatus === 'true',
        variant: parseQueryJson<RecordVariantChain>('variant', query.variant),
        include,
        resolveTableAccess: createIncludedTableAccess(context),
      }
    );
    const record = toServedRecord(served, storedRecord, Boolean(query.locale));
    const includedTables = await loadIncludedTables(
      operationContext,
      tableContext,
      include
    );

    reply.send(
      formatResponse<RecordResult['data']>({
        data: {
          record,
          dateFields: getDateFields(tableContext, ...includedTables.values()),
        },
      })
    );
  });

/**
 * Queues the Auto-fill of written records (spec §7.4). Never fails the write:
 * a table without `autoFill` is skipped.
 */
const queueAutoFill = (
  context: DatabaseRequestContext,
  operationContext: RecordOperationContext,
  table: string
): void => {
  void scheduleAutoFill({
    operationContext,
    table,
    requestedById: String(context.session.user.id),
  }).catch(() => undefined);
};

/**
 * Checks an insertion without writing anything: table, permission and locales.
 *
 * @param context - Session, project and environment of the request.
 * @param table - Table receiving the records.
 * @param input - Records, as sent by the client.
 * @param options - Write options.
 * @param schemaHash - Schema version the client was built with.
 * @returns Inserts the checked records and resolves with their ids.
 */
export const prepareRecordInsertion = async (
  context: DatabaseRequestContext,
  table: string,
  input: PlainObject[],
  options: Parameters<typeof insertStoredRecords>[3] = {},
  schemaHash?: Parameters<typeof resolveServedSchema>[1]
): Promise<() => Promise<string[]>> => {
  const operationContext = context.createOperationContext();
  const tableContext = await operationContext.getTable(table);
  const served = resolveServedSchema(tableContext, schemaHash);
  const records = input.map((record) =>
    toStoredWrite(served, record, 'insert')
  );

  for (const record of records) {
    assertContentWrite(context, tableContext, record, {
      locale: options.locale,
    });
  }

  return async () => {
    const ids = await insertStoredRecords(
      operationContext,
      table,
      records,
      options
    );

    queueAutoFill(context, operationContext, table);

    return ids;
  };
};

/** Inserts one or several records. */
export const insertRecords = async (
  request: ContractRequest<DatabaseRoutes['insertRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const insert = await prepareRecordInsertion(
      getDatabaseRequestContext(request),
      request.params.table,
      request.body.records as PlainObject[],
      request.body.options,
      request.headers[SCHEMA_HASH_HEADER]
    );

    reply.send(
      formatResponse<InsertRecordsResult['data']>({
        data: { ids: await insert() },
      })
    );
  });

/** Updates the fields of a record. */
export const updateRecord = async (
  request: ContractRequest<DatabaseRoutes['updateRecord']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId } = request.params;
    const { options = {} } = request.body;
    const operationContext = context.createOperationContext();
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

    assertContentWrite(context, tableContext, patch, {
      locale: options.locale,
      sourceLocale: record.sourceLocale,
      recordId,
    });

    const updated = await updateStoredRecord(
      operationContext,
      table,
      recordId,
      patch,
      options
    );

    queueAutoFill(context, operationContext, table);
    reply.send(
      formatResponse<RecordResult['data']>({
        data: {
          record: toServedRecord(served, updated, Boolean(options.locale)),
          dateFields: getDateFields(tableContext),
        },
      })
    );
  });

/** Deletes a record. */
export const deleteRecord = async (
  request: ContractRequest<DatabaseRoutes['deleteRecord']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId } = request.params;

    context.assertPermission('databaseRecord:write', { table, recordId });

    let undo: UndoAPI | undefined;
    const deleted = await deleteStoredRecords(
      context.createOperationContext(),
      table,
      [recordId],
      async (entries, transaction) => {
        undo = await saveDeletedItem(
          request.session,
          'databaseRecord',
          () => entries,
          transaction
        );
      }
    );

    if (deleted === 0) {
      throw new DatabaseError(
        'RECORD_NOT_FOUND',
        { table, id: recordId },
        `Record "${recordId}" not found in "${table}".`
      );
    }

    reply.send(
      formatResponse<DeletedCountResult['data']>({
        message: t({
          en: 'Record deleted',
          'en-GB': 'Record deleted',
          fr: 'Enregistrement supprimé',
          es: 'Registro eliminado',
          ru: 'Запись удалена',
          ja: 'レコードを削除しました',
          ko: '레코드가 삭제되었습니다',
          zh: '记录已删除',
          de: 'Datensatz gelöscht',
          ar: 'تم حذف السجل',
          it: 'Record eliminato',
          pt: 'Registro excluído',
          hi: 'रिकॉर्ड हटाया गया',
          tr: 'Kayıt silindi',
          pl: 'Usunięto rekord',
          id: 'Rekaman dihapus',
          vi: 'Đã xóa bản ghi',
          uk: 'Запис видалено',
          'he-IL': 'הרשומה נמחקה',
        }),
        data: { deleted },
        undo,
      })
    );
  });

/** Deletes several records. */
export const deleteRecords = async (
  request: ContractRequest<DatabaseRoutes['deleteRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseRecord:admin', { table });

    let undo: UndoAPI | undefined;
    const deleted = await deleteStoredRecords(
      context.createOperationContext(),
      table,
      request.body.ids,
      async (entries, transaction) => {
        undo = await saveDeletedItem(
          request.session,
          'databaseRecord',
          () => entries,
          transaction
        );
      }
    );

    reply.send(
      formatResponse<DeletedCountResult['data']>({
        message: deleted
          ? t({
              en: 'Records deleted',
              'en-GB': 'Records deleted',
              fr: 'Enregistrements supprimés',
              es: 'Registros eliminados',
              ru: 'Записи удалены',
              ja: 'レコードを削除しました',
              ko: '레코드가 삭제되었습니다',
              zh: '记录已删除',
              de: 'Datensätze gelöscht',
              ar: 'تم حذف السجلات',
              it: 'Record eliminati',
              pt: 'Registros excluídos',
              hi: 'रिकॉर्ड हटाए गए',
              tr: 'Kayıtlar silindi',
              pl: 'Usunięto rekordy',
              id: 'Rekaman dihapus',
              vi: 'Đã xóa các bản ghi',
              uk: 'Записи видалено',
              'he-IL': 'הרשומות נמחקו',
            })
          : undefined,
        data: { deleted },
        undo,
      })
    );
  });

/** Runs atomic writes on several tables. */
export const runBatch = async (
  request: ContractRequest<DatabaseRoutes['runBatch']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const operationContext = context.createOperationContext();
    // Writes of an application in version N-1 take the current shape
    const operations = await Promise.all(
      (request.body.operations as BatchOperationInput[]).map(
        async (operation): Promise<BatchOperationInput> => {
          if (operation.type === 'delete') return operation;

          const served = resolveServedSchema(
            await operationContext.getTable(operation.table),
            request.headers[SCHEMA_HASH_HEADER]
          );

          return operation.type === 'insert'
            ? {
                ...operation,
                data: toStoredWrite(
                  served,
                  operation.data as PlainObject,
                  'insert'
                ),
              }
            : {
                ...operation,
                patch: toStoredWrite(
                  served,
                  operation.patch as PlainObject,
                  'patch'
                ),
              };
        }
      )
    );

    for (const operation of operations) {
      const tableContext = await operationContext.getTable(operation.table);

      switch (operation.type) {
        case 'insert':
          assertContentWrite(context, tableContext, operation.data, {
            locale: operation.options?.locale,
          });
          break;
        case 'update': {
          const isPlaceholder = operation.recordId.startsWith('intlayer:');
          const sourceLocale = isPlaceholder
            ? undefined
            : (
                await findRecordForWrite(
                  operationContext,
                  operation.table,
                  operation.recordId
                )
              ).record.sourceLocale;

          assertContentWrite(context, tableContext, operation.patch, {
            locale: operation.options?.locale,
            sourceLocale,
            recordId: operation.recordId,
          });
          break;
        }
        case 'delete':
          context.assertPermission('databaseRecord:write', {
            table: operation.table,
            recordId: operation.recordId,
          });
          break;
      }
    }

    const { results, tables } = await runStoredBatch(
      operationContext,
      operations
    );

    for (const tableContext of tables) {
      queueAutoFill(context, operationContext, tableContext.definition.name);
    }

    reply.send(
      formatResponse<RunBatchResult['data']>({
        data: { results, dateFields: getDateFields(...tables) },
      })
    );
  });

/** Lists the records referencing a record, grouped by table and field. */
export const getRecordReferences = async (
  request: ContractRequest<DatabaseRoutes['getRecordReferences']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId } = request.params;

    context.assertPermission('databaseRecord:read', { table, recordId });

    const references = await getIncomingReferenceGroups(
      context.createOperationContext(),
      table,
      recordId
    );

    reply.send(
      formatResponse<GetRecordReferencesResult['data']>({
        data: { references },
      })
    );
  });

/** Lists the variants of a record. */
export const getRecordVariants = async (
  request: ContractRequest<DatabaseRoutes['getRecordVariants']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId } = request.params;

    context.assertPermission('databaseRecord:read', { table, recordId });

    const { context: tableContext, variants } = await listRecordVariants(
      context.createOperationContext(),
      table,
      recordId
    );

    reply.send(
      formatResponse<GetRecordVariantsResult['data']>({
        data: {
          variants: variants.map(toVariantAPI),
          dateFields: getDateFields(tableContext),
        },
      })
    );
  });

/** Creates or updates a variant of a record. */
export const upsertRecordVariant = async (
  request: ContractRequest<DatabaseRoutes['upsertRecordVariant']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId, variantKey } = request.params;
    const { variant, data, options = {} } = request.body;
    const operationContext = context.createOperationContext();
    const { context: tableContext, record } = await findRecordForWrite(
      operationContext,
      table,
      recordId
    );
    const [existingVariant] = await operationContext.store.findVariants(
      table,
      [record._id],
      [variantKey]
    );

    assertContentWrite(context, tableContext, data, {
      locale: options.locale,
      sourceLocale: record.sourceLocale,
      recordId,
      // A reviewer translates an existing variant but never creates one
      createsContent: !existingVariant,
    });

    const result = await upsertStoredVariant(
      operationContext,
      table,
      recordId,
      variantKey,
      variant,
      data,
      options
    );

    reply.send(
      formatResponse<UpsertRecordVariantResult['data']>({
        data: {
          variant: toVariantAPI(result.variant),
          dateFields: getDateFields(tableContext),
        },
      })
    );
  });

/** Deletes a variant of a record. */
export const deleteRecordVariant = async (
  request: ContractRequest<DatabaseRoutes['deleteRecordVariant']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId, variantKey } = request.params;

    context.assertPermission('databaseRecord:write', { table, recordId });

    let undo: UndoAPI | undefined;
    const deleted = await deleteStoredVariant(
      context.createOperationContext(),
      table,
      recordId,
      variantKey,
      async (entries, transaction) => {
        undo = await saveDeletedItem(
          request.session,
          'databaseRecord',
          () => entries,
          transaction
        );
      }
    );

    reply.send(
      formatResponse<DeleteRecordVariantResult['data']>({
        message: deleted
          ? t({
              en: 'Variant deleted',
              'en-GB': 'Variant deleted',
              fr: 'Variante supprimée',
              es: 'Variante eliminada',
              ru: 'Вариант удалён',
              ja: 'バリアントを削除しました',
              ko: '변형이 삭제되었습니다',
              zh: '变体已删除',
              de: 'Variante gelöscht',
              ar: 'تم حذف المتغير',
              it: 'Variante eliminata',
              pt: 'Variante excluída',
              hi: 'वैरिएंट हटाया गया',
              tr: 'Varyant silindi',
              pl: 'Usunięto wariant',
              id: 'Varian dihapus',
              vi: 'Đã xóa biến thể',
              uk: 'Варіант видалено',
              'he-IL': 'הווריאנט נמחק',
            })
          : undefined,
        data: { deleted },
        undo,
      })
    );
  });

/** Applies a variant to its base record. */
export const promoteRecordVariant = async (
  request: ContractRequest<DatabaseRoutes['promoteRecordVariant']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, recordId, variantKey } = request.params;

    context.assertPermission('databaseRecord:write', { table, recordId });

    const operationContext = context.createOperationContext();
    const tableContext = await operationContext.getTable(table);
    const record = await promoteStoredVariant(
      operationContext,
      table,
      recordId,
      variantKey
    );

    reply.send(
      formatResponse<RecordResult['data']>({
        data: { record, dateFields: getDateFields(tableContext) },
      })
    );
  });

/** Lists the variants used in a table. */
export const getTableVariants = async (
  request: ContractRequest<DatabaseRoutes['getTableVariants']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseRecord:read', { table });

    const operationContext = context.createOperationContext();

    await operationContext.getTable(table);

    const summaries = await operationContext.store.summarizeVariants(table);

    reply.send(
      formatResponse<GetTableVariantsResult['data']>({
        data: {
          variants: summaries.map((summary) => ({
            variantKey: summary._id,
            variant: summary.variant ?? summary._id,
            recordCount: summary.recordCount,
          })),
        },
      })
    );
  });

/** Promotes or deletes a variant on every record of a table. */
export const runTableVariantAction = async (
  request: ContractRequest<DatabaseRoutes['runTableVariantAction']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, variantKey, action } = request.params;

    context.assertPermission('databaseRecord:admin', { table });

    if (request.body.confirmVariantKey !== variantKey) {
      throw new GenericError('DATABASE_CONFIRMATION_MISMATCH', {
        table,
        variantKey,
      });
    }

    const result = await runStoredTableVariantAction(
      context.createOperationContext(),
      table,
      variantKey,
      action
    );
    const job = await recordFinishedJob({
      scope: context.scope,
      type: action === 'promote' ? 'promoteTableVariant' : 'deleteTableVariant',
      table,
      ...result,
      actor: context.actor,
    });

    reply.send(
      formatResponse<JobResult['data']>({
        data: { job: mapDatabaseJobToAPI(job) },
      })
    );
  });

/**
 * Translates records with Auto-fill (spec §7.4). `dryRun` returns the
 * estimate; otherwise the storage and the AI credits are checked, then a
 * `translate` job runs in the background.
 */
export const translateRecords = async (
  request: ContractRequest<DatabaseRoutes['translateRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;
    const { dryRun, ...input } = request.body;

    context.assertPermission('databaseRecord:write', {
      table,
      targetTranslationsOnly: true,
    });

    const operationContext = context.createOperationContext();
    const translationInput = {
      table,
      ...input,
      allowedLocales: getAllowedLocales(context),
    };
    const estimate = await estimateTranslation(
      operationContext,
      translationInput
    );

    if (dryRun || estimate.valueCount === 0) {
      reply.send(
        formatResponse<TranslateRecordsResult['data']>({
          data: { estimate, job: null },
        })
      );
      return;
    }

    if (
      estimate.availableBytes !== null &&
      estimate.addedBytes > estimate.availableBytes
    ) {
      throw new GenericError('PLAN_STORAGE_LIMIT_REACHED', {
        limitBytes: operationContext.storageLimitBytes,
        requestedBytes: estimate.addedBytes,
      });
    }

    const { session } = context;
    const job = await startRecordTranslationJob({
      operationContext,
      table,
      input: {
        ...input,
        overwriteManual: input.overwriteManual ?? false,
        allowedLocales: translationInput.allowedLocales,
        requestedById: String(session.user.id),
      },
      total: estimate.valueCount,
      project: session.project as NonNullable<typeof session.project>,
      user: session.user,
      organization: session.organization,
    });

    reply.send(
      formatResponse<TranslateRecordsResult['data']>({
        data: { estimate, job: mapDatabaseJobToAPI(job) },
      })
    );
  });

/** Exports records of a table. */
export const exportRecords = async (
  request: ContractRequest<DatabaseRoutes['exportRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;
    const { ids, locale } = request.query;

    context.assertPermission('databaseRecord:read', { table });

    const { context: tableContext, records } = await exportStoredRecords(
      context.createOperationContext(),
      table,
      ids === undefined ? undefined : [ids].flat().map(String),
      locale
    );

    reply.send(
      formatResponse<ExportRecordsResult['data']>({
        data: { records, dateFields: getDateFields(tableContext) },
      })
    );
  });

/** Imports records into a table. `replace` empties it first. */
export const importRecords = async (
  request: ContractRequest<DatabaseRoutes['importRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;
    const { mode, records } = request.body;
    const operationContext = context.createOperationContext();
    const tableContext = await operationContext.getTable(table);

    context.assertPermission(
      mode === 'replace' ? 'databaseRecord:admin' : 'databaseRecord:write',
      { table }
    );

    for (const record of records) {
      const { _id: _recordId, ...data } = record;

      assertAllowedWriteLocales(
        tableContext,
        data,
        context.locales.defaultLocale,
        getAllowedLocales(context)
      );
    }

    const { report, failures } = await importStoredRecords(
      operationContext,
      table,
      mode,
      records
    );
    const job = await recordFinishedJob({
      scope: context.scope,
      type: 'import',
      table,
      processed: report.inserted + report.replaced,
      total: records.length,
      failures,
      report,
      actor: context.actor,
    });

    reply.send(
      formatResponse<JobResult['data']>({
        data: { job: mapDatabaseJobToAPI(job) },
      })
    );
  });
