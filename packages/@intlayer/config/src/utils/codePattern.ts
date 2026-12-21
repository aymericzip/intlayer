import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import type { CodePattern, ContentRule } from '@intlayer/types/contentRule';
import { EXCLUDED_PATHS } from '../defaultValues/content';
import { getProjectRequire } from './ESMxCJSHelpers';
import { normalizePath } from './normalizePath';

/** A segment holding one of these is a glob, not a directory. */
const GLOB_EXPRESSION = /[*?[\]{}()!]/;

/** `./`, `../`, `/` or a drive: a path, never a package. */
const PATH_PREFIX_EXPRESSION = /^(?:\.{1,2}(?:\/|$)|\/|[A-Za-z]:\/)/;

/** Package a pattern starts with: `@scope/name` or `name`. */
const PACKAGE_EXPRESSION = /^(?:@[^/]+\/[^/]+|[^/]+)(?=\/|$)/;

/**
 * Patterns of the `code` of a rule.
 *
 * @example
 * getCodePatterns('src/**\/*.tsx', baseDir); // ['src/**\/*.tsx']
 */
export const getCodePatterns = (
  code: CodePattern,
  baseDir: string
): string[] => {
  const patterns = typeof code === 'function' ? code({ baseDir }) : code;

  return Array.isArray(patterns) ? patterns : [patterns];
};

const packageDirectories = new Map<string, string | undefined>();

const readPackageName = (packageJsonPath: string): string | undefined => {
  try {
    return JSON.parse(readFileSync(packageJsonPath, 'utf8')).name;
  } catch {
    return undefined;
  }
};

/** Root of an installed package, the one its `package.json` names. */
const findPackageDirectory = (
  packageName: string,
  baseDir: string
): string | undefined => {
  const cacheKey = `${baseDir}\0${packageName}`;

  if (packageDirectories.has(cacheKey)) {
    return packageDirectories.get(cacheKey);
  }

  let packageDirectory: string | undefined;

  try {
    const projectRequire = getProjectRequire(baseDir);

    // `package.json` is not always exported: its entry point is then used
    for (const request of [`${packageName}/package.json`, packageName]) {
      try {
        let directory = dirname(
          projectRequire.resolve(request, { paths: [baseDir] })
        );

        while (!packageDirectory) {
          const packageJsonPath = join(directory, 'package.json');

          if (
            existsSync(packageJsonPath) &&
            readPackageName(packageJsonPath) === packageName
          ) {
            packageDirectory = directory;
          }

          const parentDirectory = dirname(directory);

          if (parentDirectory === directory) break;

          directory = parentDirectory;
        }
      } catch {
        // Not resolvable this way
      }

      if (packageDirectory) break;
    }
  } catch {
    // No `package.json` above the project
  }

  packageDirectories.set(cacheKey, packageDirectory);

  return packageDirectory;
};

/**
 * Path of a pattern from the project root, unless it is an absolute path
 * inside the project or on another drive. `/` starts from the project root,
 * as in a rule.
 */
const toProjectPath = (pattern: string, baseDir: string): string => {
  const isInProject = pattern.startsWith(`${normalizePath(baseDir)}/`);
  const isOtherDrive = isAbsolute(pattern) && !pattern.startsWith('/');

  return isInProject || isOtherDrive ? pattern : pattern.replace(/^\/+/, '');
};

/** Path of an installed package a pattern starts with, from the project root. */
const resolvePackagePath = (path: string, baseDir: string): string => {
  if (PATH_PREFIX_EXPRESSION.test(path)) return path;

  const [packageName] = PACKAGE_EXPRESSION.exec(path) ?? [];

  if (
    !packageName ||
    GLOB_EXPRESSION.test(packageName) ||
    existsSync(join(baseDir, packageName.split('/')[0] ?? packageName))
  ) {
    return path;
  }

  const packageDirectory = findPackageDirectory(packageName, baseDir);

  if (!packageDirectory) return path;

  return `${normalizePath(relative(baseDir, packageDirectory))}${path.slice(packageName.length)}`;
};

const isDirectory = (path: string): boolean => {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
};

/**
 * Turns a `code` pattern into a glob from the project root:
 * - the installed package it starts with is replaced by its path. A pattern
 *   whose first segment exists in the project, or that starts with `./`,
 *   `../` or `/`, is kept;
 * - a directory named without a glob stands for its files.
 *
 * @example
 * resolveCodePattern('@my-org/ds/dist/**', baseDir);
 * // '../../node_modules/@my-org/ds/dist/**'
 * resolveCodePattern('@my-org/ds', baseDir);
 * // '../../node_modules/@my-org/ds/**'
 */
export const resolveCodePattern = (
  pattern: string,
  baseDir: string
): string => {
  const path = resolvePackagePath(normalizePath(pattern), baseDir);
  const hasGlob = path
    .split('/')
    .some((segment) => GLOB_EXPRESSION.test(segment));

  if (hasGlob || !isDirectory(resolve(baseDir, toProjectPath(path, baseDir)))) {
    return path;
  }

  return `${path.replace(/\/+$/, '')}/**`;
};

/**
 * Absolute directory a pattern starts from: its segments before the first
 * glob. `/` starts from the project root, as in a rule.
 */
const getPatternDirectory = (pattern: string, baseDir: string): string => {
  const segments = toProjectPath(pattern, baseDir).split('/');
  const firstGlobIndex = segments.findIndex((segment) =>
    GLOB_EXPRESSION.test(segment)
  );

  return resolve(
    baseDir,
    segments.slice(0, firstGlobIndex === -1 ? -1 : firstGlobIndex).join('/')
  );
};

/**
 * Paths the rest of the project leaves out: the `exclude` of the rules
 * without `code`, the default list when none sets one.
 */
export const getProjectExclude = (rules: readonly ContentRule[]): string[] => {
  const excludes = rules.flatMap(({ code, exclude }) =>
    code === undefined && exclude ? [exclude] : []
  );

  return excludes.length > 0 ? [...new Set(excludes.flat())] : EXCLUDED_PATHS;
};

/**
 * Directories the code of the project lives in: the project root, then the
 * directory each `code` pattern starts from, such as a design system outside
 * of the project.
 *
 * @example
 * getCodeDirectories(
 *   [{ code: '../../packages/design-system/src/**' }],
 *   '/repo/apps/web'
 * );
 * // ['/repo/apps/web', '/repo/packages/design-system/src']
 */
export const getCodeDirectories = (
  rules: readonly ContentRule[],
  baseDir: string
): string[] => [
  ...new Set([
    resolve(baseDir),
    ...rules.flatMap(({ code }) =>
      code === undefined
        ? []
        : getCodePatterns(code, baseDir).map((pattern) =>
            getPatternDirectory(resolveCodePattern(pattern, baseDir), baseDir)
          )
    ),
  ]),
];
