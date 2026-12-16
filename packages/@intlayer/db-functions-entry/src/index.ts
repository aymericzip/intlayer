/**
 * Returns the module of `database.functions`: the `query` and `mutation`
 * functions of the application, by export name.
 *
 * `@intlayer/db-functions-entry` is meant to be aliased by the bundler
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

/** Exports of the functions module, by name. */
export type DatabaseFunctionsModule = Record<string, unknown>;

/** Shape of the generated entry. */
type GeneratedEntry = { getDatabaseFunctions?: () => DatabaseFunctionsModule };

export const getDatabaseFunctions = (
  configuration: Pick<IntlayerConfig, 'system' | 'build'> = { system, build }
): DatabaseFunctionsModule => {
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
