import type { DatabaseRecordAPI } from '@intlayer/backend-contract/database';
import {
  applyTransformSteps,
  DatabaseError,
  type PlainObject,
  type TransformStep,
} from '@intlayer/db/core';
import { hashSourceValue } from './recordData';
import type { TableContext } from './tableContext';

/** Header carrying the schema hash of the calling application (spec §5.5.2). */
export const SCHEMA_HASH_HEADER = 'x-intlayer-schema-hash';

/**
 * Shape a request reads and writes in.
 *
 * - `current`: the last version; records not migrated yet are converted.
 * - `previous`: version N-1, for an application not deployed yet.
 */
export type ServedSchema =
  | { kind: 'current'; table: TableContext }
  | {
      kind: 'previous';
      table: TableContext;
      inverseSteps: TransformStep[];
      forwardSteps: TransformStep[];
    };

/**
 * Picks the shape of a request from the schema hash its application sends
 * (spec §5.5.2). No hash, or a hash the backend does not know (a schema not
 * pushed yet), reads the current version.
 *
 * @param table - Table at its current version.
 * @param schemaHash - Value of `x-intlayer-schema-hash`.
 * @param now - Date of the request.
 * @throws DatabaseError `SCHEMA_MISMATCH` (409) for version N-1 when it is no
 * longer served or one of its steps loses data.
 */
export const resolveServedSchema = (
  table: TableContext,
  schemaHash: string | string[] | undefined,
  now = new Date()
): ServedSchema => {
  const hash = Array.isArray(schemaHash) ? schemaHash[0] : schemaHash;
  const { previousVersion, schemaHash: currentHash, name } = table.document;

  if (!hash || hash === currentHash || hash !== previousVersion?.schemaHash) {
    return { kind: 'current', table };
  }

  if (!previousVersion.isInvertible || previousVersion.servedUntil < now) {
    throw new DatabaseError(
      'SCHEMA_MISMATCH',
      { table: name, status: 409 },
      `Table "${name}" changed: deploy the application built with its new schema.`
    );
  }

  return {
    kind: 'previous',
    table,
    inverseSteps: previousVersion.inverseSteps ?? [],
    forwardSteps: previousVersion.forwardSteps ?? [],
  };
};

/** Steps from version N-1 to N, for the records not migrated yet. */
const getForwardSteps = (table: TableContext): TransformStep[] =>
  table.document.previousVersion?.forwardSteps ?? [];

/** Applies steps to a record of the API. */
const transformRecord = (
  record: DatabaseRecordAPI,
  steps: TransformStep[],
  table: TableContext
): DatabaseRecordAPI => {
  if (steps.length === 0) return record;

  try {
    const transformed = applyTransformSteps(
      {
        data: record.data,
        translations: record.translations ?? {},
        sourceLocale: record.sourceLocale,
      },
      steps,
      {
        table: table.definition.name,
        hashValue: hashSourceValue,
        now: new Date().toISOString(),
      }
    );

    return {
      ...record,
      data: transformed.data,
      ...(record.translations
        ? { translations: transformed.translations }
        : {}),
    };
  } catch {
    // A record a step cannot convert is served as stored
    return record;
  }
};

/**
 * Converts a record read to the shape of the caller (spec §5.5.2): a record
 * not migrated yet goes forward for the current version; a migrated one
 * goes back for version N-1.
 *
 * @param served - Shape of the request.
 * @param record - Record as read.
 * @param isLocalized - Read in one locale: translatable fields are already
 * strings, so the steps turning a field translatable or back are skipped.
 */
export const toServedRecord = (
  served: ServedSchema,
  record: DatabaseRecordAPI,
  isLocalized: boolean
): DatabaseRecordAPI => {
  const { table } = served;
  const isMigrated = record.schemaVersion >= table.document.version;
  const keepStep = (step: TransformStep) =>
    !isLocalized ||
    (step.type !== 'toTranslatable' && step.type !== 'fromTranslatable');

  if (served.kind === 'current') {
    return isMigrated
      ? record
      : transformRecord(record, getForwardSteps(table).filter(keepStep), table);
  }

  return isMigrated
    ? transformRecord(record, served.inverseSteps.filter(keepStep), table)
    : record;
};

/**
 * Converts the content written by an application in version N-1 to the
 * current shape. A patch skips `setDefault` (it would overwrite a stored
 * value), and a translatable value stays a string: the write applies it in
 * its locale.
 *
 * @param served - Shape of the request.
 * @param data - Written content.
 * @param mode - `insert` of a whole record, or `patch` of some fields.
 */
export const toStoredWrite = (
  served: ServedSchema,
  data: PlainObject,
  mode: 'insert' | 'patch'
): PlainObject => {
  if (served.kind === 'current') return data;

  const steps = served.forwardSteps.filter(
    (step) =>
      step.type !== 'toTranslatable' &&
      (mode === 'insert' || step.type !== 'setDefault')
  );

  if (steps.length === 0) return data;

  return applyTransformSteps(
    {
      data,
      translations: {},
      sourceLocale: served.table.locales.defaultLocale,
    },
    steps,
    {
      table: served.table.definition.name,
      hashValue: hashSourceValue,
      now: new Date().toISOString(),
    }
  ).data;
};
