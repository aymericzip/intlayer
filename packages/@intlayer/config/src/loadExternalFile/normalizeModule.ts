import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { type Loader, transform } from 'esbuild';

/** Loaders that differ from the extension; JSX is common in `.js` files too. */
const LOADER_BY_EXTENSION: Record<string, Loader> = {
  '.js': 'jsx',
  '.mjs': 'jsx',
  '.cjs': 'jsx',
  '.mts': 'ts',
  '.cts': 'ts',
};

/**
 * Source of a module as plain JavaScript in the layout of esbuild: no types,
 * one top-level statement per line start, double quotes, and every export in a
 * final `export { … }`. The module is neither run nor bundled.
 *
 * @param filePath - Absolute path of a JavaScript or TypeScript file.
 * @throws When the file cannot be read or parsed.
 */
export const normalizeModule = async (filePath: string): Promise<string> => {
  const extension = extname(filePath);
  const { code } = await transform(await readFile(filePath, 'utf8'), {
    format: 'esm',
    loader: LOADER_BY_EXTENSION[extension] ?? (extension.slice(1) as Loader),
    legalComments: 'none',
    logLevel: 'silent',
    tsconfigRaw: '{}',
  });

  return code;
};
