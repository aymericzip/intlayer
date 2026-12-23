import { escapeRegExp, normalizePath } from '@intlayer/config/utils';

/**
 * Patterns shared by the hook `filter`s and the hook handlers.
 *
 * Rolldown evaluates a hook `filter` natively, which saves a call into
 * JavaScript per module. Vite reads it from 6.3: older versions call the
 * handler for every module, so the handlers test their module as well.
 */

/** Source files, whatever the query a framework plugin appended. */
export const SOURCE_MODULE_PATTERN =
  /\.(?:tsx?|[mc]?jsx?|vue|svelte|astro)(?:\?|$)/;

/** Modules of a dependency: a query naming `node_modules` does not count. */
export const NODE_MODULES_PATTERN = /^[^?]*[\\/]node_modules[\\/]/;

/** Modules holding an `import()`. */
export const DYNAMIC_IMPORT_PATTERN = /\bimport\s*\(/;

/**
 * Matches the files under one of the directories, in either path separator.
 *
 * @param directories - Absolute directories, any separator.
 * @param extension - Extension of the files (`.json`), any file without it.
 */
export const createDirectoryPattern = (
  directories: readonly string[],
  extension?: string
): RegExp => {
  const directoryAlternatives = directories
    .map((directory) =>
      escapeRegExp(normalizePath(directory)).replaceAll('/', String.raw`[\\/]`)
    )
    .join('|');
  const fileSuffix = extension
    ? String.raw`[^?]*${escapeRegExp(extension)}(?:\?|$)`
    : '';

  return new RegExp(
    String.raw`^(?:${directoryAlternatives})[\\/]${fileSuffix}`
  );
};
