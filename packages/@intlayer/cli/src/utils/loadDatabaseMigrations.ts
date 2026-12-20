import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { basename, extname, isAbsolute, join } from 'node:path';
import { loadExternalFile } from '@intlayer/config/file';
import type { IntlayerConfig } from '@intlayer/types/config';

/** Default directory of the migration files (spec §5.5.1). */
const DEFAULT_MIGRATIONS_DIR = './db/migrations';

/** Extensions of a migration file. */
const MIGRATION_EXTENSIONS = new Set([
  '.ts',
  '.mts',
  '.cts',
  '.js',
  '.mjs',
  '.cjs',
]);

/** One declarative step, as plain data. */
type MigrationStep = Record<string, unknown> & { type: string };

/** Whether a value looks like a declarative step. */
const isMigrationStep = (value: unknown): value is MigrationStep =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { type?: unknown }).type === 'string';

/** `up()` of a migration: one record in its old shape, in its new one. */
export type MigrationFunction = (
  record: Record<string, unknown>
) => Record<string, unknown> | Promise<Record<string, unknown>>;

/** Migration ready to be pushed: plain data, identified by its file name. */
export type PushedMigration = {
  /** File name without extension: `20261208_1430_item_title_to_object`. */
  id: string;
  table: string;
  description?: string;
  /** Declarative steps (`TransformStep[]` of `@intlayer/db`); empty for a function. */
  steps: MigrationStep[];
  /** `function`: `up()` runs on this machine (spec §5.5.3). */
  kind?: 'steps' | 'function';
  /** `sha256:<hex>` of the table and the steps: an applied migration cannot change. */
  checksum: string;
};

/** Result of {@link loadDatabaseMigrations}. */
export type LoadedMigrations = {
  migrations: PushedMigration[];
  /** `up()` of the migrations written as a function, by migration id. */
  functions: Map<string, MigrationFunction>;
  /** Files skipped, with the reason. */
  skipped: { file: string; reason: string }[];
};

/** JSON with sorted keys, so the checksum does not depend on key order. */
const toCanonicalJson = (value: unknown): string =>
  JSON.stringify(value, (_key, nestedValue: unknown) =>
    nestedValue &&
    typeof nestedValue === 'object' &&
    !Array.isArray(nestedValue)
      ? Object.fromEntries(
          Object.entries(nestedValue as Record<string, unknown>).sort(
            ([left], [right]) => left.localeCompare(right)
          )
        )
      : nestedValue
  );

/** Absolute directory of the migration files. */
const resolveMigrationsDir = (configuration: IntlayerConfig): string => {
  const directory =
    configuration.database?.migrationsDir ?? DEFAULT_MIGRATIONS_DIR;

  return isAbsolute(directory)
    ? directory
    : join(configuration.system.baseDir, directory);
};

/**
 * Loads the migration files of `database.migrationsDir`, ordered by file
 * name (spec §5.5). Declarative migrations are pushed with their steps; a
 * migration written as a function is pushed as a declaration (its checksum
 * covers the file source), and its `up()` is kept to run on this machine.
 *
 * @param configuration - Project configuration.
 */
export const loadDatabaseMigrations = async (
  configuration: IntlayerConfig
): Promise<LoadedMigrations> => {
  const directory = resolveMigrationsDir(configuration);
  let fileNames: string[];

  try {
    fileNames = await readdir(directory);
  } catch {
    return { migrations: [], functions: new Map(), skipped: [] };
  }

  const migrations: PushedMigration[] = [];
  const functions = new Map<string, MigrationFunction>();
  const skipped: LoadedMigrations['skipped'] = [];

  for (const fileName of fileNames
    .filter(
      (name) =>
        MIGRATION_EXTENSIONS.has(extname(name)) && !name.endsWith('.d.ts')
    )
    .sort()) {
    const loaded: unknown = await loadExternalFile(join(directory, fileName));
    const definition = (
      loaded && typeof loaded === 'object' && 'default' in loaded
        ? (loaded as { default: unknown }).default
        : loaded
    ) as {
      table?: unknown;
      description?: unknown;
      steps?: unknown;
      up?: unknown;
    } | null;

    if (!definition || typeof definition.table !== 'string') {
      skipped.push({
        file: fileName,
        reason: 'no default export with a table',
      });
      continue;
    }
    const id = basename(fileName, extname(fileName));
    const description =
      typeof definition.description === 'string'
        ? { description: definition.description }
        : {};

    if (typeof definition.up === 'function') {
      const source = await readFile(join(directory, fileName), 'utf-8');

      functions.set(id, definition.up as MigrationFunction);
      migrations.push({
        id,
        table: definition.table,
        ...description,
        steps: [],
        kind: 'function',
        checksum: `sha256:${createHash('sha256')
          .update(toCanonicalJson({ table: definition.table, source }))
          .digest('hex')}`,
      });
      continue;
    }
    if (
      !Array.isArray(definition.steps) ||
      !definition.steps.every(isMigrationStep)
    ) {
      skipped.push({ file: fileName, reason: 'no valid steps' });
      continue;
    }

    const steps: MigrationStep[] = definition.steps;

    migrations.push({
      id,
      table: definition.table,
      ...description,
      steps,
      checksum: `sha256:${createHash('sha256')
        .update(toCanonicalJson({ table: definition.table, steps }))
        .digest('hex')}`,
    });
  }

  return { migrations, functions, skipped };
};
