import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/** Extensions tried when following a relative import to its source file. */
const RELATIVE_IMPORT_SUFFIXES = [
  '',
  '.ts',
  '.tsx',
  '.mts',
  '.js',
  '.jsx',
  '.mjs',
  '/index.ts',
  '/index.js',
];

/** Usual path aliases of an application: `@/i18n`, `~/i18n`, `#i18n`. */
const ALIASED_IMPORT_PATTERN = /^(@\/|~|#|src\/)/;

/** Names given to the module configuring the i18n library. */
const INSTANCE_MODULE_NAME_PATTERN = /i18n|lingui/i;

/** Source code of a relatively imported module, `undefined` if unreadable. */
export const readRelativeModule = (
  importerFilePath: string,
  importSource: string
): string | undefined => {
  const basePath = resolve(dirname(importerFilePath), importSource);

  for (const suffix of RELATIVE_IMPORT_SUFFIXES) {
    try {
      return readFileSync(`${basePath}${suffix}`, 'utf-8');
    } catch {
      // Not this extension
    }
  }

  return undefined;
};

/**
 * Whether a module of the application likely exports the instance of an i18n
 * library: `import i18next from './i18n'`, where `./i18n` imports `i18next`.
 *
 * A wrong guess only keeps more content in the bundle.
 *
 * @param importerFilePath - File holding the import.
 * @param importSource - Module specifier of the import.
 * @param librarySources - Module specifiers of the library.
 */
export const isLibraryInstanceModule = (
  importerFilePath: string,
  importSource: string,
  librarySources: readonly string[]
): boolean => {
  const isRelative = importSource.startsWith('.');

  if (!isRelative && !ALIASED_IMPORT_PATTERN.test(importSource)) return false;
  if (INSTANCE_MODULE_NAME_PATTERN.test(importSource)) return true;
  if (!isRelative) return false;

  const sourceCode = readRelativeModule(importerFilePath, importSource);

  return librarySources.some(
    (librarySource) =>
      sourceCode?.includes(`'${librarySource}'`) ||
      sourceCode?.includes(`"${librarySource}"`)
  );
};
