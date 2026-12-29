/**
 * Returns a loader per `query` and `mutation` of the `.db` files
 * (`database.functions`), by `key` then by export name.
 *
 * `@intlayer/entry/db-functions` is meant to be aliased by the bundler
 * configuration (webpack, Vite, Turbopack, esbuild, Metro, …) to the generated
 * `.intlayer/main/database_functions` entry. Outside a bundler (Node) this stub
 * reads the entry itself. Only the server entry of `@intlayer/db` imports it.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { build, system } from '@intlayer/config/built';
import {
  configESMxCJSRequire,
  DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';

/** Loaders of the functions, by key then by name. */
export type DatabaseFunctionLoaders = Record<
  string,
  Record<string, () => Promise<unknown>>
>;

/** Shape of the generated entry. */
type GeneratedEntry = { getDatabaseFunctions?: () => DatabaseFunctionLoaders };

export const getDatabaseFunctions = (
  configuration: Pick<IntlayerConfig, 'system' | 'build'> = { system, build }
): DatabaseFunctionLoaders => {
  const entryPath = join(
    configuration.system.mainDir,
    `${DATABASE_FUNCTIONS_ENTRY_FILE_NAME}.cjs`
  );

  if (!existsSync(entryPath)) return {};

  const entry = (configuration.build.require ?? configESMxCJSRequire)(
    entryPath
  ) as GeneratedEntry;

  return entry.getDatabaseFunctions?.() ?? {};
};
