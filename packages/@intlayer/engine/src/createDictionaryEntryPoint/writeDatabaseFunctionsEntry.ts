import { rm } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import {
  DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
  normalizePath,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { writeFileIfChanged } from '../writeFileIfChanged';

/**
 * Path of the `database.functions` module relative to `fromDir`, as an import
 * specifier (POSIX separators, explicit `./`), or `undefined` when the
 * configuration declares no functions.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param fromDir - Directory of the importing file.
 */
export const getDatabaseFunctionsSpecifier = (
  configuration: IntlayerConfig,
  fromDir: string
): string | undefined => {
  const functionsPath = configuration.database?.functions;

  if (!functionsPath) return undefined;

  const relativePath = normalizePath(
    relative(fromDir, resolve(configuration.system.baseDir, functionsPath))
  );

  return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
};

/**
 * Content of the generated entry: `getDatabaseFunctions()` returns the
 * functions module. The CJS form requires it lazily, so a functions module
 * importing `@intlayer/db` never meets a half-loaded cycle.
 */
export const generateDatabaseFunctionsEntryContent = (
  specifier: string,
  format: 'cjs' | 'esm'
): string =>
  format === 'esm'
    ? `import * as databaseFunctions from ${JSON.stringify(specifier)};\n\nexport const getDatabaseFunctions = () => databaseFunctions;\n`
    : `const getDatabaseFunctions = () => require(${JSON.stringify(specifier)});\n\nmodule.exports = { getDatabaseFunctions };\n`;

/**
 * Writes `.intlayer/main/database_functions.{mjs,cjs}`, which
 * `@intlayer/db-functions-entry` resolves to (see `getAlias`). Without
 * `database.functions`, removes a previous entry.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param formats - Output formats to write.
 */
export const writeDatabaseFunctionsEntry = async (
  configuration: IntlayerConfig,
  formats: ('cjs' | 'esm')[]
): Promise<void> => {
  const { mainDir } = configuration.system;
  const specifier = getDatabaseFunctionsSpecifier(configuration, mainDir);

  await Promise.all(
    (['cjs', 'esm'] as const).map(async (format) => {
      const entryPath = resolve(
        mainDir,
        `${DATABASE_FUNCTIONS_ENTRY_FILE_NAME}.${format === 'cjs' ? 'cjs' : 'mjs'}`
      );

      if (!specifier || !formats.includes(format)) {
        await rm(entryPath, { force: true });
        return;
      }

      await writeFileIfChanged(
        entryPath,
        generateDatabaseFunctionsEntryContent(specifier, format)
      );
    })
  );
};
