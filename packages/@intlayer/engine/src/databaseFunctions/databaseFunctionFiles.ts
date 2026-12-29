import { relative, resolve } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import fg from 'fast-glob';
import {
  getExcludedPaths,
  getExclusionGlobs,
  isPathExcluded,
} from '../contentRules/excludedPath';
import {
  compilePathPattern,
  expandBraces,
  getStaticDirectory,
  type PathPattern,
  toGlob,
} from '../contentRules/pathPattern';

/** Files searched without `database.functions`: `comments.db.ts`. */
export const DEFAULT_DATABASE_FUNCTIONS_PATTERN =
  '**/*.db.{ts,tsx,mts,cts,js,jsx,mjs,cjs}';

/** Directory the `query` / `mutation` files are searched in. */
export type DatabaseFunctionSource = {
  /** Absolute path, with `/` separators. */
  directory: string;
  /** Files of the directory that hold functions. */
  pattern: PathPattern;
  /** Whether the pattern names a single file. */
  isFilePath: boolean;
};

type DatabaseFunctionsConfiguration = Pick<
  IntlayerConfig,
  'system' | 'database' | 'content'
>;

/**
 * Where the functions of a project are searched. Empty without a `database`
 * section: other projects never pay for the search.
 */
export const getDatabaseFunctionSources = ({
  database,
  system,
}: DatabaseFunctionsConfiguration): DatabaseFunctionSource[] => {
  if (!database) return [];

  return [database.functions ?? DEFAULT_DATABASE_FUNCTIONS_PATTERN]
    .flat()
    .flatMap((pattern) => expandBraces(normalizePath(pattern)))
    .map((pattern) => {
      const source = pattern.replace(/^(?:\.\/)+/, '');
      const staticDirectory = getStaticDirectory(source);

      return {
        directory: normalizePath(resolve(system.baseDir, staticDirectory)),
        pattern: compilePathPattern(
          source.slice(staticDirectory.length).replace(/^\/+/, '')
        ),
        isFilePath: !fg.isDynamicPattern(source),
      };
    });
};

/**
 * Whether a file holds functions of the project.
 *
 * @param filePath - Absolute path.
 */
export const isDatabaseFunctionFile = (
  filePath: string,
  sources: DatabaseFunctionSource[],
  configuration: DatabaseFunctionsConfiguration
): boolean =>
  sources.some(({ directory, pattern, isFilePath }) => {
    const relativePath = normalizePath(relative(directory, filePath));

    return (
      !relativePath.startsWith('../') &&
      pattern.expression.test(relativePath) &&
      (isFilePath ||
        !isPathExcluded(filePath, {
          baseDir: configuration.system.baseDir,
          directory,
          excludedPath: getExcludedPaths(configuration),
        }))
    );
  });

/**
 * Lists the files holding the `query` and `mutation` functions, as absolute
 * paths. A file named by `database.functions` is listed even when missing, so
 * the bundler reports it.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const listDatabaseFunctionFiles = async (
  configuration: DatabaseFunctionsConfiguration
): Promise<string[]> => {
  const sources = getDatabaseFunctionSources(configuration);
  const ignore = getExclusionGlobs(getExcludedPaths(configuration));

  const filePaths = await Promise.all(
    sources.map(async (source) => {
      const { directory, pattern, isFilePath } = source;

      if (isFilePath) return [`${directory}/${pattern.source}`];

      const matchedPaths = await fg(toGlob(pattern.source), {
        cwd: directory,
        ignore,
        absolute: true,
        dot: true,
      });

      return matchedPaths.filter((filePath) =>
        isDatabaseFunctionFile(filePath, [source], configuration)
      );
    })
  );

  // The file system decides the order of a walk
  return [...new Set(filePaths.flat().map(normalizePath))].sort();
};
