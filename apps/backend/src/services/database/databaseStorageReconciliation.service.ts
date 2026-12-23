import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import { DatabaseStorageUsageModel } from '@schemas/databaseAccess.schema';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import { OrganizationModel } from '@schemas/organization.schema';
import { ProjectModel } from '@schemas/project.schema';
import { UserModel } from '@schemas/user.schema';
import { getOrganizationAssetsBytes } from '@services/asset.service';
import { sendEmail } from '@services/email.service';
import { Types } from 'mongoose';
import type { Organization } from '@/types/organization.types';
import { getStorageLimitBytes } from './databaseStorage.service';
import { measureProjectTables } from './recordStore';

/** Share of the limit from which the admins are warned (spec §6.6). */
const WARNING_RATIO = 0.8;

/** Alert levels stored on the usage, in percent of the limit. */
type AlertLevel = 0 | 80 | 100;

/** Alert level of a usage: `100` at the limit, `80` from 80 %. */
export const getAlertLevel = (
  usedBytes: number,
  limitBytes: number | null
): AlertLevel => {
  if (limitBytes === null || limitBytes <= 0) return 0;
  if (usedBytes >= limitBytes) return 100;
  if (usedBytes >= limitBytes * WARNING_RATIO) return 80;

  return 0;
};

/** Size for people, base 1000 like the plans: `412 MB`. */
const formatBytes = (bytes: number, locale?: Locale): string => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const unitIndex = Math.min(
    bytes > 0 ? Math.floor(Math.log10(bytes) / 3) : 0,
    units.length - 1
  );

  return `${new Intl.NumberFormat(locale, {
    maximumFractionDigits: unitIndex === 0 ? 0 : 1,
  }).format(bytes / 1000 ** unitIndex)} ${units[unitIndex]}`;
};

/** Result of the reconciliation of one organization. */
export type OrganizationStorageReport = {
  organizationId: string;
  /** Counter before, measured value after. */
  previousBytes: number;
  databaseBytes: number;
  assetsBytes: number;
  alertSent: AlertLevel | null;
};

/**
 * Recomputes the storage counters of an organization from its stored
 * documents (spec §6.6): the bytes and record count of each table, the bytes
 * of the organization and of its assets. Counters drift when a write fails
 * between its reservation and its rollback; this brings them back.
 *
 * @param organizationId - Organization to reconcile.
 * @returns Bytes before and after.
 */
export const reconcileOrganizationStorage = async (
  organizationId: Types.ObjectId
): Promise<Omit<OrganizationStorageReport, 'alertSent'>> => {
  const projects = await ProjectModel.find(
    { organizationId },
    { _id: 1 }
  ).lean();
  const projectIds = projects.map(
    (project) => new Types.ObjectId(String(project._id))
  );
  const measuredTables = projectIds.length
    ? await measureProjectTables(projectIds)
    : [];
  const measuredByTable = new Map(
    measuredTables.map((table) => [
      [
        table.projectId.toHexString(),
        table.environmentId?.toHexString() ?? 'production',
        table.table,
      ].join(':'),
      table,
    ])
  );
  const tables = await DatabaseTableModel.find(
    { organizationId },
    { projectId: 1, environmentId: 1, name: 1 }
  ).lean();

  const tableUpdates = tables.map((table) => {
    const measured = measuredByTable.get(
      [
        String(table.projectId),
        table.environmentId ? String(table.environmentId) : 'production',
        table.name,
      ].join(':')
    );

    return {
      updateOne: {
        filter: { _id: table._id },
        update: {
          $set: {
            recordCount: measured?.recordCount ?? 0,
            storageBytes: measured?.storageBytes ?? 0,
          },
        },
      },
    };
  });

  if (tableUpdates.length) await DatabaseTableModel.bulkWrite(tableUpdates);

  const databaseBytes = measuredTables.reduce(
    (total, table) => total + table.storageBytes,
    0
  );
  const assetsBytes = await getOrganizationAssetsBytes(organizationId);
  const previousUsage = await DatabaseStorageUsageModel.findOneAndUpdate(
    { organizationId },
    {
      $set: { usedBytes: databaseBytes, assetsBytes, reconciledAt: new Date() },
    },
    { upsert: true }
  ).lean();

  return {
    organizationId: organizationId.toHexString(),
    previousBytes: previousUsage?.usedBytes ?? 0,
    databaseBytes,
    assetsBytes,
  };
};

/** What the alerts need to know about an organization. */
export type StorageAlertOrganization = {
  id: string;
  name: string;
  adminsIds: unknown[];
  plan?: Organization['plan'];
};

/** Emails the admins of an organization about its storage. */
const sendStorageAlert = async (
  organization: StorageAlertOrganization,
  level: 80 | 100,
  usedBytes: number,
  limitBytes: number
): Promise<void> => {
  const admins = await UserModel.find(
    { _id: { $in: organization.adminsIds.map(String) } },
    { email: 1, name: 1, lang: 1 }
  ).lean();

  for (const admin of admins) {
    if (!admin.email) continue;

    const locale = admin.lang as Locale | undefined;

    await sendEmail({
      type: level === 100 ? 'databaseStorageReached' : 'databaseStorageWarning',
      to: admin.email,
      locale,
      organizationId: organization.id,
      username: admin.name,
      organizationName: organization.name,
      usedText: formatBytes(usedBytes, locale),
      limitText: formatBytes(limitBytes, locale),
      storageUrl: `${process.env.STUDIO_URL}/organization#plan`,
      supportUrl: `${process.env.STUDIO_URL}/support`,
    });
  }
};

/**
 * Warns the admins once when the storage of their organization crosses 80 %
 * and 100 % of the limit (spec §6.6). The level is claimed atomically before
 * sending, so overlapping runs never send an email twice; it goes back down
 * when space is freed, so a later crossing warns again.
 *
 * @param organization - Organization, with its plan and admins.
 * @returns The level warned about, `null` when nothing was sent.
 */
export const notifyStorageThreshold = async (
  organization: StorageAlertOrganization
): Promise<AlertLevel | null> => {
  const organizationId = new Types.ObjectId(String(organization.id));
  const limitBytes = getStorageLimitBytes(organization);
  const usage = await DatabaseStorageUsageModel.findOne({
    organizationId,
  }).lean();
  const usedBytes = (usage?.usedBytes ?? 0) + (usage?.assetsBytes ?? 0);
  const level = getAlertLevel(usedBytes, limitBytes);
  const previousLevel = usage?.alertLevel ?? 0;

  if (level <= previousLevel) {
    if (level < previousLevel) {
      await DatabaseStorageUsageModel.updateOne(
        { organizationId },
        { $set: { alertLevel: level } }
      );
    }
    return null;
  }

  const claimed = await DatabaseStorageUsageModel.updateOne(
    { organizationId, alertLevel: { $lt: level } },
    { $set: { alertLevel: level } }
  );

  if (claimed.modifiedCount === 0 || limitBytes === null || level === 0) {
    return null;
  }

  await sendStorageAlert(organization, level, usedBytes, limitBytes);

  return level;
};

/**
 * Reconciles the storage of every organization that stores database
 * records, then warns those past 80 % or 100 % of their limit.
 *
 * @returns One report per organization.
 */
export const processDatabaseStorage = async (): Promise<
  OrganizationStorageReport[]
> => {
  const organizationIds = new Set<string>([
    ...(await DatabaseTableModel.distinct('organizationId')).map(String),
    ...(await DatabaseStorageUsageModel.distinct('organizationId')).map(String),
  ]);
  const reports: OrganizationStorageReport[] = [];

  for (const organizationId of organizationIds) {
    try {
      const organization = await OrganizationModel.findById(organizationId, {
        name: 1,
        adminsIds: 1,
        plan: 1,
      }).lean();

      if (!organization) continue;

      const report = await reconcileOrganizationStorage(
        new Types.ObjectId(organizationId)
      );
      const alertSent = await notifyStorageThreshold({
        id: organizationId,
        name: organization.name,
        adminsIds: organization.adminsIds,
        plan: organization.plan,
      });

      reports.push({ ...report, alertSent });
    } catch (error) {
      logger.error('Storage reconciliation failed', {
        organizationId,
        error,
      });
    }
  }

  return reports;
};
