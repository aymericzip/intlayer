/**
 * `node --import @intlayer/db/register script.js`: resolves the tables exported
 * by `@intlayer/db` in a script Node runs without a bundler. Node reads the
 * names of the exports before running any code, so it needs the generated
 * entry itself. Bundlers alias it, and Bun needs nothing.
 */
import { existsSync } from 'node:fs';
import * as nodeModule from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { system } from '@intlayer/config/built';
import { DATABASE_TABLES_ENTRY_FILE_NAME } from '@intlayer/config/utils';

const entryPath = join(
  system.mainDir,
  `${DATABASE_TABLES_ENTRY_FILE_NAME}.mjs`
);

if (!nodeModule.registerHooks) {
  throw new Error('@intlayer/db/register needs Node.js 22.15 or later.');
}

nodeModule.registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier === '@intlayer/entry/db-tables' && existsSync(entryPath)
      ? { url: pathToFileURL(entryPath).href, shortCircuit: true }
      : nextResolve(specifier, context),
});
