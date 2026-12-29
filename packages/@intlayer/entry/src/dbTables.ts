/**
 * Exports one value per table and per key of the `.db` functions, re-exported by
 * `@intlayer/db`.
 *
 * `@intlayer/entry/db-tables` is meant to be aliased by the bundler
 * configuration to the generated `.intlayer/main/database_tables` entry.
 * Outside a bundler this CommonJS stub copies the exports of the entry: Bun
 * sees them, Node needs `--import @intlayer/db/register`.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { build, system } from '@intlayer/config/built';
import {
  configESMxCJSRequire,
  DATABASE_TABLES_ENTRY_FILE_NAME,
} from '@intlayer/config/utils';

declare const module: { exports: object };

const entryPath = join(
  system.mainDir,
  `${DATABASE_TABLES_ENTRY_FILE_NAME}.cjs`
);

if (existsSync(entryPath)) {
  Object.assign(
    module.exports,
    (build.require ?? configESMxCJSRequire)(entryPath)
  );
}
