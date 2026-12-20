import { statSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { getProjectRequire } from './ESMxCJSHelpers';

/**
 * Resolves a directory of the configuration from the project base: a path, or
 * an installed package through `require.resolve`.
 *
 * @param pathInput - Path, or package specifier.
 * @param baseDir - Project root directory.
 * @returns The absolute path of the directory.
 */
export const resolveDirectory = (
  pathInput: string,
  baseDir: string
): string => {
  const resolveWith = (requireFunction: NodeJS.Require): string => {
    try {
      return requireFunction.resolve(pathInput, { paths: [baseDir] });
    } catch (error) {
      if (pathInput.startsWith('.') || isAbsolute(pathInput)) throw error;

      return requireFunction.resolve(`${pathInput}/package.json`, {
        paths: [baseDir],
      });
    }
  };

  let absolutePath: string;

  try {
    absolutePath = resolveWith(getProjectRequire(baseDir));
  } catch {
    absolutePath = isAbsolute(pathInput) ? pathInput : join(baseDir, pathInput);
  }

  try {
    if (statSync(absolutePath).isFile()) return dirname(absolutePath);
  } catch {
    if (/\.[a-z0-9]+$/i.test(absolutePath)) return dirname(absolutePath);
  }

  return absolutePath;
};
