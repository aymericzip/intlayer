/**
 * Pushes the tables of `database.tables` (`intlayer.config.ts`) to Intlayer
 * Database: creates the new ones, applies compatible changes, archives the
 * tables removed from the configuration. Server only.
 *
 * Prerequisites: `editor.clientId` in `intlayer.config.ts` and
 * `INTLAYER_CLIENT_SECRET` in `.env`, for an access key granted
 * `databaseSchema:write` (plus `databaseRecord:read` and
 * `databaseRecord:write` for `db:seed`).
 *
 * Run with `bun run db:push`; `bun run db:push --dry-run` reports only.
 */
import { pushDatabaseTables } from '@intlayer/db';

const dryRun = process.argv.includes('--dry-run');
const { applied, reports, issues } = await pushDatabaseTables({ dryRun });

for (const issue of issues) {
  console.warn(
    `[db:push] ${issue.severity} ${issue.table}${issue.path ? `.${issue.path}` : ''}: ${issue.message}`
  );
}

for (const report of reports) {
  const invalid =
    report.invalidRecordCount === undefined
      ? ''
      : ` (${report.invalidRecordCount} invalid records)`;

  console.info(`[db:push] ${report.table}: ${report.classification}${invalid}`);
}

console.info(
  applied
    ? '[db:push] Tables pushed.'
    : '[db:push] Nothing applied: see the reports above.'
);
