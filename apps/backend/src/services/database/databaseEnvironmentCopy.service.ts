import { isDatabaseError, type PlainObject } from '@intlayer/db/core';
import {
  DatabaseTableModel,
  DatabaseTableVersionModel,
} from '@schemas/databaseTable.schema';
import { AppError } from '@utils/errors';
import { Types } from 'mongoose';
import type {
  DatabaseActor,
  DatabaseRecordFailure,
  DatabaseScope,
  DatabaseTableDocument,
  RecordDocument,
} from '@/types/database.types';
import { recordFinishedJob } from './databaseJob.service';
import {
  insertOneRecord,
  measureRecord,
  type RecordOperationContext,
  updateOneRecord,
} from './databaseRecord.service';
import { adjustTableCounters, reserveStorage } from './databaseStorage.service';
import {
  createTableResolver,
  listTableDocuments,
} from './databaseTable.service';
import { createRecordStore, type RecordStore } from './recordStore';
import {
  createTableContext,
  type ProjectLocales,
  type TableContext,
  toWireValue,
} from './tableContext';

/** How records already in the target are handled (spec §5.6). */
export type EnvironmentCopyStrategy = 'overwrite' | 'fill-missing';

/** Inputs of {@link copyDatabaseBetweenEnvironments}. */
export type EnvironmentCopyInput = {
  source: DatabaseScope;
  target: DatabaseScope;
  strategy: EnvironmentCopyStrategy;
  locales: ProjectLocales;
  actor: DatabaseActor;
  /** Storage limit of the organization, `null` when unlimited. */
  storageLimitBytes: number | null;
};

/** Outcome of a copy. */
export type EnvironmentCopyReport = {
  copiedRecords: number;
  skippedRecords: number;
  failures: DatabaseRecordFailure[];
};

/** Error code of a failure, or its message. */
const getFailureReason = (error: unknown): string => {
  if (error instanceof AppError) return error.errorKey;
  if (isDatabaseError(error)) return error.code;

  return (error as Error)?.message ?? 'UNKNOWN_ERROR';
};

/**
 * Orders tables so that a referenced table is copied before the tables
 * referencing it (spec §4.6). Cycles keep their declaration order.
 */
export const orderTablesByReferences = (
  tables: DatabaseTableDocument[],
  locales: ProjectLocales
): DatabaseTableDocument[] => {
  const byName = new Map(tables.map((table) => [table.name, table]));
  const ordered: DatabaseTableDocument[] = [];
  const visited = new Set<string>();

  const visit = (table: DatabaseTableDocument, path: Set<string>): void => {
    if (visited.has(table.name) || path.has(table.name)) return;

    path.add(table.name);

    for (const reference of createTableContext(table, locales).analysis
      .references) {
      const referencedTable = reference.reference
        ? byName.get(reference.reference.ref)
        : undefined;

      if (referencedTable) visit(referencedTable, path);
    }

    visited.add(table.name);
    ordered.push(table);
  };

  for (const table of tables) visit(table, new Set());

  return ordered;
};

/**
 * Creates a table of the source in the target, empty, at the same version.
 */
const createTargetTable = async (
  target: DatabaseScope,
  table: DatabaseTableDocument,
  actor: DatabaseActor
): Promise<void> => {
  const {
    _id: _sourceId,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    ...definition
  } = table;

  await DatabaseTableModel.create({
    ...definition,
    organizationId: target.organizationId,
    projectId: target.projectId,
    environmentId: target.environmentId,
    status: 'active',
    storage: 'shared',
    recordCount: 0,
    storageBytes: 0,
    previousVersion: null,
    migrationId: null,
    lastPushedAt: new Date(),
    lastPushedBy: actor,
  });
  await DatabaseTableVersionModel.create({
    projectId: target.projectId,
    environmentId: target.environmentId,
    table: table.name,
    version: table.version,
    schemaHash: table.schemaHash,
    jsonSchema: table.jsonSchema,
    options: table.options,
    createdBy: actor,
  });
};

/**
 * Replaces the variants of a target record with those of the source record.
 * Variants hold no unique value nor reference (spec §8.3): they are copied
 * as they are.
 */
const copyVariants = async (
  sourceStore: RecordStore,
  targetStore: RecordStore,
  table: string,
  recordId: Types.ObjectId,
  storageLimitBytes: number | null
): Promise<void> => {
  const [sourceVariants, targetVariants] = await Promise.all([
    sourceStore.findVariants(table, [recordId]),
    targetStore.findVariants(table, [recordId]),
  ]);

  for (const variant of targetVariants as RecordDocument[]) {
    if (!variant.variantKey) continue;

    await targetStore.deleteVariant(table, recordId, variant.variantKey);
    await reserveStorage(
      targetStore.scope.organizationId,
      -variant.sizeBytes,
      null
    );
    await adjustTableCounters(targetStore.scope, table, {
      storageBytes: -variant.sizeBytes,
    });
  }

  for (const variant of sourceVariants as RecordDocument[]) {
    const copiedVariant: RecordDocument = {
      ...variant,
      _id: new Types.ObjectId(),
      projectId: targetStore.scope.projectId,
      environmentId: targetStore.scope.environmentId,
    };

    copiedVariant.sizeBytes = measureRecord(table, copiedVariant);

    await reserveStorage(
      targetStore.scope.organizationId,
      copiedVariant.sizeBytes,
      storageLimitBytes
    );
    await targetStore.insertVariant(copiedVariant);
    await adjustTableCounters(targetStore.scope, table, {
      storageBytes: copiedVariant.sizeBytes,
    });
  }
};

/**
 * Writes one source record in the target, with its id, then restores its
 * translation states: no Auto-fill runs again, no AI credit is spent twice.
 */
const copyRecord = async (
  targetContext: RecordOperationContext,
  tableContext: TableContext,
  record: RecordDocument,
  exists: boolean
): Promise<void> => {
  const table = tableContext.definition.name;
  const data = toWireValue(record.data) as PlainObject;
  const written = exists
    ? await updateOneRecord(
        targetContext,
        tableContext,
        record._id.toHexString(),
        data,
        { locale: record.sourceLocale }
      )
    : await insertOneRecord(targetContext, tableContext, data, {
        locale: record.sourceLocale,
        recordId: record._id,
      });

  await targetContext.store.replaceRecordFields(
    table,
    written._id,
    written.updatedAt,
    { translations: record.translations, sourceLocale: record.sourceLocale }
  );
};

/**
 * Copies the tables and records of an environment into another one (spec
 * §5.6, §8.4): tables in the order of their references, ids kept, translation
 * states and variants copied. A table missing from the target is created at
 * the source version; a table at another schema version is skipped (migrate
 * the target first). A record whose reference or unique value is refused by
 * the target is listed in the report.
 *
 * @param input - Source, target, strategy, author and storage limit.
 * @returns Records copied and skipped, and the failures.
 */
export const copyDatabaseBetweenEnvironments = async (
  input: EnvironmentCopyInput
): Promise<EnvironmentCopyReport> => {
  const { source, target, strategy, locales, actor, storageLimitBytes } = input;
  const sourceStore = createRecordStore(source);
  const targetStore = createRecordStore(target);
  const [sourceTables, targetTables] = await Promise.all([
    listTableDocuments(source),
    listTableDocuments(target),
  ]);
  const targetByName = new Map(
    targetTables.map((table) => [table.name, table])
  );
  const report: EnvironmentCopyReport = {
    copiedRecords: 0,
    skippedRecords: 0,
    failures: [],
  };
  const copiedTables: DatabaseTableDocument[] = [];

  for (const table of orderTablesByReferences(
    sourceTables.filter((candidate) => candidate.status === 'active'),
    locales
  )) {
    const targetTable = targetByName.get(table.name);

    if (!targetTable) {
      await createTargetTable(target, table, actor);
    } else if (
      targetTable.schemaHash !== table.schemaHash ||
      targetTable.status !== 'active'
    ) {
      report.failures.push({
        table: table.name,
        reason: 'SCHEMA_MISMATCH',
      });
      continue;
    }

    copiedTables.push(table);
  }

  const targetContext: RecordOperationContext = {
    store: targetStore,
    getTable: createTableResolver(target, locales),
    actor,
    storageLimitBytes,
  };
  // Records refused for a reference copied later, retried once at the end
  const retries: { tableContext: TableContext; record: RecordDocument }[] = [];

  const copyOne = async (
    tableContext: TableContext,
    record: RecordDocument,
    isRetry: boolean
  ): Promise<void> => {
    const table = tableContext.definition.name;
    const exists = Boolean(await targetStore.findRecord(table, record._id));

    if (exists && strategy === 'fill-missing') {
      report.skippedRecords += 1;
      return;
    }

    try {
      await copyRecord(targetContext, tableContext, record, exists);
      await copyVariants(
        sourceStore,
        targetStore,
        table,
        record._id,
        storageLimitBytes
      );
      report.copiedRecords += 1;
    } catch (error) {
      const reason = getFailureReason(error);

      // The storage limit stops the whole copy
      if (reason === 'PLAN_STORAGE_LIMIT_REACHED') throw error;

      if (!isRetry && reason === 'REFERENCE_NOT_FOUND') {
        retries.push({ tableContext, record });
        return;
      }

      report.failures.push({
        recordId: record._id.toHexString(),
        table,
        reason,
      });
    }
  };

  try {
    for (const table of copiedTables) {
      const tableContext = await targetContext.getTable(table.name);

      for await (const record of sourceStore.iterateRecords(table.name)) {
        await copyOne(tableContext, record as RecordDocument, false);
      }
    }

    for (const { tableContext, record } of retries) {
      await copyOne(tableContext, record, true);
    }
  } catch (error) {
    report.failures.unshift({ reason: getFailureReason(error) });
  }

  return report;
};

/**
 * Copies the database between environments and records the report as a
 * `migrateEnvironment` job of the target, shown in the CMS.
 *
 * @param input - Source, target, strategy, author and storage limit.
 */
export const copyDatabaseAndRecordJob = async (
  input: EnvironmentCopyInput
): Promise<EnvironmentCopyReport> => {
  const report = await copyDatabaseBetweenEnvironments(input);

  await recordFinishedJob({
    scope: input.target,
    type: 'migrateEnvironment',
    processed: report.copiedRecords,
    total:
      report.copiedRecords + report.skippedRecords + report.failures.length,
    failures: report.failures,
    report: {
      copied: report.copiedRecords,
      skipped: report.skippedRecords,
      failed: report.failures.length,
    },
    actor: input.actor,
  });

  return report;
};
