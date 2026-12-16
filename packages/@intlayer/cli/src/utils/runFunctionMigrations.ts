import type { IntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { MigrationFunction } from './loadDatabaseMigrations';

/** A migration as the API returns it. */
type DatabaseMigrationAPI = NonNullable<
  Awaited<ReturnType<IntlayerAPIProxy['database']['finishMigration']>>['data']
>['migration'];

/** Outcome of {@link runFunctionMigrations}. */
export type FunctionMigrationsResult = {
  /** Every migration ran to its end. */
  isSuccess: boolean;
  /** Records `up()` threw on, left in their previous shape. */
  failedRecordCount: number;
};

/**
 * Runs migrations written as a function on this machine (spec §5.5.3): reads
 * the records not migrated yet page by page through the API, applies `up()`
 * to each, sends them back (the backend checks them against the new schema),
 * then ends the migration, which reopens the table to writes. No user code
 * runs on Intlayer's servers.
 *
 * @param configuration - Project configuration, for the logger.
 * @param intlayerAPI - Authenticated API client of the CLI session.
 * @param migrations - Pending function migrations, in file order.
 * @param functions - `up()` of each migration, by migration id.
 */
export const runFunctionMigrations = async (
  configuration: IntlayerConfig,
  intlayerAPI: IntlayerAPIProxy,
  migrations: DatabaseMigrationAPI[],
  functions: Map<string, MigrationFunction>
): Promise<FunctionMigrationsResult> => {
  const appLogger = getAppLogger(configuration);
  let isSuccess = true;
  let failedRecordCount = 0;

  for (const migration of migrations) {
    const name = migration.migrationId ?? migration.id;
    const up = migration.migrationId
      ? functions.get(migration.migrationId)
      : undefined;

    if (!up) {
      appLogger(
        [
          'Migration',
          colorize(name, ANSIColors.BEIGE),
          'is pending but its file is missing: restore it, then run',
          colorize('npx intlayer db migrate', ANSIColors.CYAN),
        ],
        { level: 'error' }
      );
      isSuccess = false;
      continue;
    }

    try {
      let cursor: string | undefined;
      let processed = 0;

      do {
        const page = await intlayerAPI.database.getMigrationRecords(
          { migrationId: migration.id },
          cursor ? { cursor } : {}
        );
        const records = page.data?.records ?? [];
        const transformed: { _id: string; data: Record<string, unknown> }[] =
          [];

        for (const record of records) {
          try {
            transformed.push({
              _id: record._id,
              data: await up({ ...record.data }),
            });
          } catch (error) {
            failedRecordCount += 1;
            appLogger(
              [
                colorize(name, ANSIColors.BEIGE),
                `up() failed on ${record._id}:`,
                extractErrorMessage(error),
              ],
              { level: 'warn' }
            );
          }
        }

        if (transformed.length > 0) {
          await intlayerAPI.database.writeMigrationRecords(
            { migrationId: migration.id },
            { records: transformed }
          );
        }

        processed += records.length;
        cursor = page.data?.cursor ?? undefined;
      } while (cursor);

      const finished = await intlayerAPI.database.finishMigration({
        migrationId: migration.id,
      });
      const invalidCount = finished.data?.migration.failures.length ?? 0;

      appLogger(
        [
          'Migration',
          colorize(name, ANSIColors.BEIGE),
          'applied:',
          colorizeNumber(processed),
          'records',
          ...(invalidCount > 0
            ? [
                colorize('(', ANSIColors.GREY),
                colorizeNumber(invalidCount),
                colorize(
                  'fail the new schema and are marked invalid)',
                  ANSIColors.GREY
                ),
              ]
            : []),
        ].join(' ')
      );
    } catch (error) {
      isSuccess = false;
      appLogger(
        [
          'Migration',
          colorize(name, ANSIColors.BEIGE),
          'stopped:',
          extractErrorMessage(error),
          '- run',
          colorize('npx intlayer db migrate', ANSIColors.CYAN),
          'to resume it',
        ],
        { level: 'error' }
      );
    }
  }

  return { isSuccess, failedRecordCount };
};
