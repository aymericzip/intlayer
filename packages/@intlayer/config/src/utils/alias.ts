import { join, relative } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getExtension } from './getExtension';
import { normalizePath } from './normalizePath';

export type GetAliasOptions = {
  configuration: IntlayerConfig;
  format?: 'esm' | 'cjs';
  formatter?: (value: string) => string;
};

/**
 * Generated entry of `.intlayer/main` that loads the `.db`
 * files (`database.functions`), resolved through `@intlayer/entry/db-functions`.
 */
export const DATABASE_FUNCTIONS_ENTRY_FILE_NAME = 'database_functions';

/**
 * Generated entry of `.intlayer/main` that exports the database tables and
 * the keys of the `.db` functions,
 * resolved through `@intlayer/entry/db-tables`.
 */
export const DATABASE_TABLES_ENTRY_FILE_NAME = 'database_tables';

/**
 * Runtime exports of `@intlayer/db` itself: no table nor key of a `.db` function
 * can take these names. Checked against the package by its tests.
 */
export const RESERVED_DATABASE_EXPORT_NAMES: readonly string[] = [
  'DatabaseError',
  'configureDB',
  'configureDBFunctions',
  'createDB',
  'createEndUserAuth',
  'createIntlayerAdapter',
  'createServerConnection',
  'db',
  'isDatabaseError',
  'mutation',
  'pushDatabaseTables',
  'query',
];

/**
 * Operations of a table: a `.db` function defined on a table cannot take these
 * names. Checked against `@intlayer/db` by its tests.
 */
export const DATABASE_TABLE_OPERATION_NAMES: readonly string[] = [
  'get',
  'list',
  'normalizeId',
  'insert',
  'insertMany',
  'update',
  'delete',
  'insertOperation',
  'updateOperation',
  'deleteOperation',
  'listVariants',
  'upsertVariant',
  'promoteVariant',
  'deleteVariant',
];

/**
 * Generated entry of `.intlayer/main` that exports the current feature flag
 * values, resolved through `@intlayer/entry/flags`.
 */
export const FLAGS_ENTRY_FILE_NAME = 'flags';

/** File of `system.flagsDir` holding the feature flag values set by hand or by the CMS. */
export const FLAGS_VALUES_FILE_NAME = 'flags.json';

/**
 * Generated entry files of `.intlayer/main`, keyed by the `@intlayer/entry`
 * subpath that resolves to them. Every one is always written, even empty, so
 * that its alias always exists (see `getAlias`).
 */
const ENTRY_SUBPATH_FILES = {
  unmerged: 'unmerged_dictionaries',
  remote: 'remote_dictionaries',
  dynamic: 'dynamic_dictionaries',
  fetch: 'fetch_dictionaries',
  'db-functions': DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
  'db-tables': DATABASE_TABLES_ENTRY_FILE_NAME,
  flags: FLAGS_ENTRY_FILE_NAME,
} as const;

type EntrySubpath = keyof typeof ENTRY_SUBPATH_FILES;

type EntrySubpathAlias = {
  [Subpath in EntrySubpath as `@intlayer/entry/${Subpath}`]: string;
};

/**
 * Maps the aliasable Intlayer packages to the generated `.intlayer` files so
 * bundlers (webpack, Vite, Turbopack, esbuild, Metro, …) resolve them to the
 * app's own dictionaries, database functions and flags, and hot reload on any
 * change.
 *
 * Key order matters: webpack (enhanced-resolve) and Vite match string aliases
 * by prefix and stop at the first hit, so the bare `@intlayer/entry` key MUST
 * come after its subpaths, and every subpath MUST be aliased. Otherwise
 * `@intlayer/entry/flags` would be rewritten to `<dictionaries entry>/flags`.
 */
export const getAlias = ({
  configuration,
  format,
  formatter = (value: string) => value,
}: GetAliasOptions) => {
  const extension = getExtension(
    configuration,
    format ?? configuration.system.outputFormat[0] ?? 'esm'
  );

  const { baseDir, mainDir, configDir } = configuration.system;

  const toAliasPath = (absolutePath: string) =>
    formatter(normalizePath(relative(baseDir, absolutePath)));

  const subpathAlias = Object.fromEntries(
    Object.entries(ENTRY_SUBPATH_FILES).map(([subpath, fileName]) => [
      `@intlayer/entry/${subpath}`,
      toAliasPath(join(mainDir, `${fileName}.${extension}`)),
    ])
  ) as EntrySubpathAlias;

  return {
    ...subpathAlias,
    '@intlayer/entry': toAliasPath(join(mainDir, `dictionaries.${extension}`)),
    '@intlayer/config/built': toAliasPath(
      join(configDir, `configuration.${extension}`)
    ),
  };
};
