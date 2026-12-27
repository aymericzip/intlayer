import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type { RecordDocument } from '@/types/database.types';
import type {
  DeletedRecordEntry,
  UnlinkedRecord,
} from '@/types/deletedItem.types';
import {
  assertReferencesExist,
  assertWritable,
  type RecordOperationContext,
  toReferenceEntries,
  updateStoredRecord,
  withStore,
  withUniqueConflict,
} from './databaseRecord.service';
import { adjustTableCounters, reserveStorage } from './databaseStorage.service';
import { getHeldReferences, getUniqueKeys } from './recordData';
import { isDuplicateKeyError } from './recordStore';
import type { TableContext } from './tableContext';

/** Records of one table to put back. */
type TableRestoration = {
  context: TableContext;
  /** Base records. */
  records: RecordDocument[];
  variants: RecordDocument[];
};

/** Undoes one write, on a server without transactions. */
type UndoStep = () => Promise<void>;

/** Raises the error of records that no longer fit the database. */
const throwConflict = (details: object): never => {
  throw new GenericError('DELETED_ITEM_CONFLICT', details);
};

const getIds = (records: RecordDocument[]): Types.ObjectId[] =>
  records.map((record) => record._id);

/** Groups deleted records by table, checking that the tables did not change. */
const groupByTable = async (
  { getTable }: RecordOperationContext,
  entries: DeletedRecordEntry[]
): Promise<TableRestoration[]> => {
  const restorations = new Map<string, TableRestoration>();

  for (const entry of entries) {
    if (entry.type !== 'deleted') continue;

    const { record, tableVersion } = entry;
    const restoration = restorations.get(record.table) ?? {
      context: await getTable(record.table),
      records: [],
      variants: [],
    };

    // A migration ran since: the records have the shape of the old schema
    if (restoration.context.document.version !== tableVersion) {
      throwConflict({ table: record.table });
    }

    if (record.variantOf) restoration.variants.push(record);
    else restoration.records.push(record);

    restorations.set(record.table, restoration);
  }

  return [...restorations.values()];
};

/** Checks, before any write, that nothing took the place of the records. */
const assertRestorable = async (
  { store }: RecordOperationContext,
  restorations: TableRestoration[]
): Promise<void> => {
  const restoredIds = new Set(
    restorations.flatMap(({ context, records }) =>
      records.map(({ _id }) => `${context.definition.name}:${_id}`)
    )
  );

  for (const { context, records, variants } of restorations) {
    const table = context.definition.name;

    assertWritable(context);

    const existingIds = await store.findExistingIds(table, getIds(records));

    if (existingIds.size > 0) throwConflict({ table, ids: [...existingIds] });

    // Variants deleted alone: their record must live, without a new variant
    const loneVariants = variants.filter(
      ({ variantOf }) => !restoredIds.has(`${table}:${variantOf}`)
    );

    for (const { variantOf, variantKey } of loneVariants) {
      if (!variantOf || !variantKey) continue;

      const base = await store.findRecord(table, variantOf);
      const homonyms = await store.findVariants(
        table,
        [variantOf],
        [variantKey]
      );

      if (!base || homonyms.length > 0) throwConflict({ table, variantKey });
    }

    await assertReferencesExist(
      store,
      table,
      records
        .flatMap((record) => getHeldReferences(context, record.data))
        .filter(({ toTable, toId }) => !restoredIds.has(`${toTable}:${toId}`))
    );
  }
};

/** Puts the records of one table back, with their references and counters. */
const restoreTableRecords = async (
  { store, storageLimitBytes }: RecordOperationContext,
  { context, records, variants }: TableRestoration,
  undoSteps: UndoStep[]
): Promise<void> => {
  const table = context.definition.name;
  const { organizationId } = store.scope;
  const documents = [...records, ...variants];
  const documentIds = getIds(documents);
  const uniqueKeys = records.flatMap((record) =>
    getUniqueKeys(context, record.data).map((key) => ({
      ...key,
      recordId: record._id,
    }))
  );
  const storageBytes = documents.reduce(
    (total, { sizeBytes }) => total + (sizeBytes ?? 0),
    0
  );

  await withUniqueConflict(store, context, documentIds, uniqueKeys, () =>
    store.insertUniqueKeys(table, uniqueKeys)
  );
  undoSteps.push(() => store.deleteUniqueKeyEntries(table, uniqueKeys));

  await reserveStorage(
    organizationId,
    storageBytes,
    storageLimitBytes,
    store.session
  );
  undoSteps.push(() => reserveStorage(organizationId, -storageBytes, null));

  undoSteps.push(async () => {
    await store.deleteRecords(table, documentIds);
  });

  try {
    await store.insertRecords(documents);
  } catch (error) {
    if (isDuplicateKeyError(error)) throwConflict({ table });
    throw error;
  }

  undoSteps.push(() => store.deleteOutgoingReferences(table, documentIds));
  await store.insertOutgoingReferences(
    table,
    records.flatMap((record) =>
      toReferenceEntries(getHeldReferences(context, record.data)).map(
        (reference) => ({ ...reference, fromId: record._id })
      )
    )
  );

  const change = { recordCount: records.length, storageBytes };

  await adjustTableCounters(store.scope, table, change, store.session);
  undoSteps.push(() =>
    adjustTableCounters(store.scope, table, {
      recordCount: -change.recordCount,
      storageBytes: -change.storageBytes,
    })
  );
};

/** Gives its references back to a record, unless it changed since. */
const relinkRecord = async (
  operationContext: RecordOperationContext,
  { record, unlinkedAt }: UnlinkedRecord
): Promise<void> => {
  const { store, getTable } = operationContext;
  const current = await store.findRecord(record.table, record._id);

  if (current?.updatedAt.getTime() !== unlinkedAt.getTime()) return;

  await updateStoredRecord(
    operationContext,
    await getTable(record.table),
    current,
    {
      data: record.data,
      translations: record.translations,
      sourceLocale: record.sourceLocale,
    },
    { keepsSchemaState: true }
  );
};

/**
 * Undoes a deletion: the records come back with their ids, variants,
 * references and unique values, as well as the references other records lost.
 *
 * @param operationContext - Storage and tables of the environment.
 * @param entries - What the deletion removed, see `RecordDeletionListener`.
 * @throws GenericError `DELETED_ITEM_CONFLICT` when the table was migrated or
 * something took the place of a record.
 */
export const restoreDeletedRecords = (
  operationContext: RecordOperationContext,
  entries: DeletedRecordEntry[]
): Promise<void> =>
  operationContext.store.withTransaction(async (store) => {
    const context = withStore(operationContext, store);
    const undoSteps: UndoStep[] = [];

    const restorations = await groupByTable(context, entries);

    await assertRestorable(context, restorations);

    try {
      for (const restoration of restorations) {
        await restoreTableRecords(context, restoration, undoSteps);
      }
    } catch (error) {
      if (!store.session) {
        for (const undoStep of undoSteps.reverse()) await undoStep();
      }
      throw error;
    }

    for (const entry of entries) {
      if (entry.type === 'unlinked') await relinkRecord(context, entry);
    }
  });
