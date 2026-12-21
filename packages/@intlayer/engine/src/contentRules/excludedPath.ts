import { isAbsolute, relative } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  compilePathPattern,
  expandBraces,
  type PathPattern,
} from './pathPattern';

/** An entry of the `exclude` of a rule, ready to be matched. */
type ExclusionPattern = {
  /** Glob, from the project root unless it starts with `**`. */
  source: string;
  /** Whether it applies at any depth (`**\/dist/**`). */
  isFloating: boolean;
  /** Matches the excluded files, and the files of an excluded directory. */
  patterns: PathPattern[];
};

const GLOB_EXPRESSION = /[*?[\]{}()!]/;

/**
 * Glob of an excluded path, with the same meaning as in a `.gitignore`: a bare
 * name (`dist`) applies at any depth, a path (`src/legacy`) from the root.
 */
const toExclusionGlob = (excludedPath: string): string => {
  const path = normalizePath(excludedPath);
  const isAnchored = /^\.?\//.test(path);
  const glob = path.replace(/^(?:\.?\/)+/, '').replace(/\/+$/, '');
  const isName = !glob.includes('/') && !GLOB_EXPRESSION.test(glob);

  return isName && !isAnchored ? `**/${glob}` : glob;
};

const compileExclusion = (excludedPath: string): ExclusionPattern => {
  const source = toExclusionGlob(excludedPath);

  return {
    source,
    isFloating: source.startsWith('**/'),
    patterns: expandBraces(source)
      .flatMap((glob) => [glob, `${glob}/**`])
      .map(compilePathPattern),
  };
};

const compiledExclusions = new Map<string, ExclusionPattern>();

const getExclusion = (excludedPath: string): ExclusionPattern => {
  const cachedExclusion = compiledExclusions.get(excludedPath);

  if (cachedExclusion) return cachedExclusion;

  const exclusion = compileExclusion(excludedPath);

  compiledExclusions.set(excludedPath, exclusion);

  return exclusion;
};

/**
 * Paths the rest of the project leaves out: the `exclude` of the rules without
 * `code`, the default list for a partial configuration.
 */
export const getExcludedPaths = (
  configuration: Partial<Pick<IntlayerConfig, 'content'>>
): string[] => configuration.content?.exclude ?? EXCLUDED_PATHS;

/** Stands for any file of a directory. */
const ANY_FILE_NAME = '\0';

const isMatched = (
  relativePath: string,
  { patterns }: ExclusionPattern
): boolean => patterns.some(({ expression }) => expression.test(relativePath));

/** Where a file is searched from, and what is left out. */
export type ExclusionContext = {
  /** Project root, the exclusions are relative to. */
  baseDir: string;
  /** Directory the search names. Default: the project root. */
  directory?: string;
  /** `exclude` of the rule */
  excludedPath: string[];
};

/**
 * Whether a file is left out by the `exclude` of a rule.
 *
 * A directory named explicitly wins over the exclusion that contains it (a
 * package in `node_modules`, a `dist`), which then applies below it only. What
 * contains the project itself (`~/build/app`) is never considered.
 *
 * @param filePath - Absolute path, or path from the project root.
 */
export const isPathExcluded = (
  filePath: string,
  { baseDir, directory = baseDir, excludedPath }: ExclusionContext
): boolean => {
  const getRelativePath = (from: string, path: string) =>
    normalizePath(isAbsolute(path) ? relative(from, path) : path);

  const relativePath = getRelativePath(baseDir, filePath);
  const directoryPath = getRelativePath(baseDir, directory);

  return excludedPath.map(getExclusion).some((exclusion) => {
    const isDirectoryExcluded =
      directoryPath !== '' &&
      isMatched(`${directoryPath}/${ANY_FILE_NAME}`, exclusion);

    if (!isDirectoryExcluded) {
      return isMatched(relativePath, exclusion);
    }

    // Only what is below the directory
    return (
      exclusion.isFloating &&
      isMatched(relativePath.slice(directoryPath.length + 1), exclusion)
    );
  });
};

/**
 * Globs a walk of a directory can skip right away, relative to it. The result
 * still goes through {@link isPathExcluded}: a path from the project root has
 * no equivalent below another directory.
 */
export const getExclusionGlobs = (excludedPath: string[]): string[] => {
  const floatingGlobs = excludedPath
    .map(getExclusion)
    .filter(({ isFloating }) => isFloating)
    .flatMap(({ source }) => [source, `${source.replace(/\/\*\*$/, '')}/**`]);

  return [...new Set(floatingGlobs)];
};
