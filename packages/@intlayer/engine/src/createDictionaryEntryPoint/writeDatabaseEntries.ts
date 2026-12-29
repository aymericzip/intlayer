import { rm } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import {
  DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
  DATABASE_TABLES_ENTRY_FILE_NAME,
  normalizePath,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  type DatabaseExportDeclaration,
  getDatabaseExports,
  groupDatabaseFunctions,
  listDatabaseFunctions,
} from '../databaseFunctions/databaseFunctions';
import type { DatabaseFunctionDeclaration } from '../databaseFunctions/readDatabaseFunctions';
import { writeFileIfChanged } from '../writeFileIfChanged';

/**
 * Path of a file as an import specifier: POSIX separators, explicit `./`.
 *
 * @param filePath - Absolute path of the imported file.
 * @param fromDir - Directory of the importing file.
 */
export const getDatabaseFunctionsSpecifier = (
  filePath: string,
  fromDir: string
): string => {
  const relativePath = normalizePath(relative(fromDir, filePath));

  return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
};

/**
 * Content of the functions entry: `getDatabaseFunctions()` returns a loader per
 * function, by key then by name. A file is evaluated when one of its functions
 * is called, so a call never pays for the other files, and a file importing
 * `@intlayer/db` never meets a half-loaded cycle.
 *
 * @param databaseFunctions - Functions of the `.db` files.
 * @param fromDir - Directory of the entry.
 * @param format - Output format.
 */
export const generateDatabaseFunctionsEntryContent = (
  databaseFunctions: DatabaseFunctionDeclaration[],
  fromDir: string,
  format: 'cjs' | 'esm'
): string => {
  const isESM = format === 'esm';
  const keys = [...groupDatabaseFunctions(databaseFunctions)].map(
    ([key, functionsOfKey]) => {
      const loaders = functionsOfKey.map(({ name, filePath }) => {
        const specifier = JSON.stringify(
          getDatabaseFunctionsSpecifier(filePath, fromDir)
        );

        return `    ${name}: async () => (${isESM ? `await import(${specifier})` : `require(${specifier})`}).${name},\n`;
      });

      return `  ${key}: {\n${loaders.join('')}  },\n`;
    }
  );
  const declaration = `const getDatabaseFunctions = () => (${keys.length > 0 ? `{\n${keys.join('')}}` : '{}'});\n`;

  return isESM
    ? `export ${declaration}`
    : `${declaration}\nmodule.exports = { getDatabaseFunctions };\n`;
};

/**
 * Content of the tables entry: one export per table and per key of the
 * functions, which `@intlayer/db` exports again. It holds names only, never
 * the code of the functions: client bundles include it.
 *
 * @param databaseExports - Exports of the project.
 * @param format - Output format.
 */
export const generateDatabaseTablesEntryContent = (
  databaseExports: DatabaseExportDeclaration[],
  format: 'cjs' | 'esm'
): string => {
  const isESM = format === 'esm';

  // Projects without tables may not have `@intlayer/db` installed
  if (databaseExports.length === 0) return isESM ? 'export {};\n' : '';

  const importLine = isESM
    ? `import { createDatabaseExport } from '@intlayer/db/table';\n`
    : `const { createDatabaseExport } = require('@intlayer/db/table');\n`;
  const exportLines = databaseExports.map(
    ({ key, isTable }) =>
      `${isESM ? 'export const ' : 'exports.'}${key} = /* @__PURE__ */ createDatabaseExport('${key}', ${isTable});\n`
  );

  return `${importLine}\n${exportLines.join('')}`;
};

/**
 * Writes the entries of Intlayer Database in `.intlayer/main`, see `getAlias`:
 *
 * - `database_functions`, for `@intlayer/entry/db-functions`.
 * - `database_tables`, for `@intlayer/entry/db-tables`.
 *
 * They always exist, empty if need be: the bare `@intlayer/entry` alias would
 * capture the specifiers by prefix otherwise.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param formats - Output formats to write.
 * @param databaseFunctions - Functions of the `.db` files. Default: searched.
 */
export const writeDatabaseEntries = async (
  configuration: IntlayerConfig,
  formats: ('cjs' | 'esm')[],
  databaseFunctions?: DatabaseFunctionDeclaration[]
): Promise<void> => {
  const { mainDir } = configuration.system;
  const functions =
    databaseFunctions ?? (await listDatabaseFunctions(configuration));
  const databaseExports = getDatabaseExports(configuration, functions);

  const writeEntry = async (
    fileName: string,
    format: 'cjs' | 'esm',
    content: string
  ): Promise<void> => {
    const entryPath = resolve(
      mainDir,
      `${fileName}.${format === 'cjs' ? 'cjs' : 'mjs'}`
    );

    if (formats.includes(format)) await writeFileIfChanged(entryPath, content);
    else await rm(entryPath, { force: true });
  };

  await Promise.all(
    (['cjs', 'esm'] as const).flatMap((format) => [
      writeEntry(
        DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
        format,
        generateDatabaseFunctionsEntryContent(functions, mainDir, format)
      ),
      writeEntry(
        DATABASE_TABLES_ENTRY_FILE_NAME,
        format,
        generateDatabaseTablesEntryContent(databaseExports, format)
      ),
    ])
  );
};
