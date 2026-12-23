import { DatabaseStorageUsageModel } from '@schemas/databaseAccess.schema';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import { GenericError } from '@utils/errors';
import { getPlanDetails } from '@utils/plan';
import type { mongo, Types } from 'mongoose';
import type { DatabaseScope } from '@/types/database.types';
import type { Organization } from '@/types/organization.types';

/** Bytes in a megabyte, the unit of `totalStorage` in the plans. */
const BYTES_PER_MEGABYTE = 1_000_000;

/**
 * Storage limit of an organization (spec §6.6), `null` when unlimited
 * (ENTERPRISE, LIFETIME, self-hosted).
 *
 * @param organization - Organization of the session.
 */
export const getStorageLimitBytes = (
  organization: Pick<Organization, 'plan'> | null | undefined
): number | null => {
  const totalStorage = getPlanDetails(organization?.plan).totalStorage;

  return typeof totalStorage === 'number'
    ? totalStorage * BYTES_PER_MEGABYTE
    : null;
};

/**
 * Reserves storage before a write that grows the volume (spec §6.6): a single
 * conditional increment, so two concurrent writes cannot exceed the limit
 * together. A negative delta is always applied.
 *
 * @param organizationId - Organization of the session.
 * @param deltaBytes - Bytes added (positive) or freed (negative).
 * @param limitBytes - Limit of the plan, `null` when unlimited.
 * @param session - Transaction of the write.
 * @throws GenericError `PLAN_STORAGE_LIMIT_REACHED`.
 */
export const reserveStorage = async (
  organizationId: Types.ObjectId,
  deltaBytes: number,
  limitBytes: number | null,
  session?: mongo.ClientSession
): Promise<void> => {
  if (deltaBytes === 0) return;

  if (deltaBytes < 0 || limitBytes === null) {
    await DatabaseStorageUsageModel.updateOne(
      { organizationId },
      { $inc: { usedBytes: deltaBytes } },
      { upsert: true, session }
    );
    return;
  }

  // Assets count in the same limit as the records (spec §6.6)
  const reserve = async (): Promise<boolean> => {
    const { matchedCount } = await DatabaseStorageUsageModel.updateOne(
      {
        organizationId,
        $expr: {
          $lte: [
            { $add: ['$usedBytes', { $ifNull: ['$assetsBytes', 0] }] },
            limitBytes - deltaBytes,
          ],
        },
      },
      { $inc: { usedBytes: deltaBytes } },
      { session }
    );

    return matchedCount === 1;
  };

  if (await reserve()) return;

  // First write of the organization: its counter does not exist yet
  const { upsertedCount } = await DatabaseStorageUsageModel.updateOne(
    { organizationId },
    { $setOnInsert: { usedBytes: 0 } },
    { upsert: true, session }
  );

  if (upsertedCount === 0 || !(await reserve())) {
    throw new GenericError('PLAN_STORAGE_LIMIT_REACHED', {
      limitBytes,
      requestedBytes: deltaBytes,
    });
  }
};

/** Bytes an organization stores, by kind. */
export type StorageUsage = {
  /** Database records, variants included. */
  databaseBytes: number;
  /** Uploaded assets. */
  assetsBytes: number;
};

/**
 * Bytes an organization stores, from its counters.
 *
 * @param organizationId - Organization.
 */
export const getStorageUsage = async (
  organizationId: Types.ObjectId
): Promise<StorageUsage> => {
  const usage = await DatabaseStorageUsageModel.findOne({
    organizationId,
  }).lean();

  return {
    databaseBytes: Math.max(usage?.usedBytes ?? 0, 0),
    assetsBytes: Math.max(usage?.assetsBytes ?? 0, 0),
  };
};

/**
 * Bytes counted in the limit of the plan: records and assets.
 *
 * @param organizationId - Organization.
 */
export const getUsedStorageBytes = async (
  organizationId: Types.ObjectId
): Promise<number> => {
  const { databaseBytes, assetsBytes } = await getStorageUsage(organizationId);

  return databaseBytes + assetsBytes;
};

/**
 * Stores the bytes of the assets of an organization, counted in its limit.
 *
 * @param organizationId - Organization.
 * @param assetsBytes - Total size of its assets.
 */
export const setAssetsBytes = async (
  organizationId: Types.ObjectId,
  assetsBytes: number
): Promise<void> => {
  await DatabaseStorageUsageModel.updateOne(
    { organizationId },
    {
      $set: { assetsBytes: Math.max(assetsBytes, 0) },
      $setOnInsert: { usedBytes: 0 },
    },
    { upsert: true }
  );
};

/**
 * Refuses an upload the limit of the plan cannot hold (spec §6.6).
 *
 * @param organizationId - Organization.
 * @param addedBytes - Bytes the upload adds.
 * @param limitBytes - Limit of the plan, `null` when unlimited.
 * @throws GenericError `PLAN_STORAGE_LIMIT_REACHED`.
 */
export const assertStorageAvailable = async (
  organizationId: Types.ObjectId,
  addedBytes: number,
  limitBytes: number | null
): Promise<void> => {
  if (limitBytes === null || addedBytes <= 0) return;

  const usedBytes = await getUsedStorageBytes(organizationId);

  if (usedBytes + addedBytes > limitBytes) {
    throw new GenericError('PLAN_STORAGE_LIMIT_REACHED', {
      limitBytes,
      requestedBytes: addedBytes,
    });
  }
};

/**
 * Updates the record count and the volume of a table after a write.
 *
 * @param scope - Project and environment.
 * @param table - Table name.
 * @param change - Base records and bytes added (negative when removed).
 * @param session - Transaction of the write.
 */
export const adjustTableCounters = async (
  scope: DatabaseScope,
  table: string,
  change: { recordCount?: number; storageBytes?: number },
  session?: mongo.ClientSession
): Promise<void> => {
  const increments = {
    ...(change.recordCount ? { recordCount: change.recordCount } : {}),
    ...(change.storageBytes ? { storageBytes: change.storageBytes } : {}),
  };

  if (Object.keys(increments).length === 0) return;

  await DatabaseTableModel.updateOne(
    {
      projectId: scope.projectId,
      environmentId: scope.environmentId,
      name: table,
    },
    { $inc: increments },
    { session }
  );
};
