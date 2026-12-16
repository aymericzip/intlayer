/**
 * Scheduled job: recomputes the storage counters of Intlayer Database from
 * the stored documents, then warns organization admins at 80 % and 100 % of
 * their plan (spec §6.6).
 *
 * Meant for a Coolify scheduled task on the backend container (nightly):
 *   bun dist/esm/jobs/reconcileDatabaseStorage.mjs
 *
 * Each alert is claimed atomically before sending, so overlapping runs never
 * send it twice.
 */
import { logger } from '@logger';
import { processDatabaseStorage } from '@services/database/databaseStorageReconciliation.service';
import { getMongoDBUri } from '@utils/mongoDB/getMongoDBUri';
import dotenv from 'dotenv';
import { connect, disconnect } from 'mongoose';

const environment = process.env.NODE_ENV || 'development';

dotenv.config({
  path: [
    `.env.${environment}.local`,
    `.env.${environment}`,
    '.env.local',
    '.env',
  ],
  quiet: true,
});

/** Runs the job once and returns the process exit code. */
const runJob = async (): Promise<number> => {
  await connect(getMongoDBUri());

  try {
    const reports = await processDatabaseStorage();
    const driftedCount = reports.filter(
      (report) => report.previousBytes !== report.databaseBytes
    ).length;
    const alertCount = reports.filter((report) => report.alertSent).length;

    logger.info(
      `Database storage reconciled: ${reports.length} organizations, ${driftedCount} corrected, ${alertCount} alerts sent`
    );

    return 0;
  } catch (error) {
    logger.error(
      `Database storage job failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );

    return 1;
  } finally {
    await disconnect();
  }
};

process.exit(await runJob());
