import { existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { FILE_EXTENSIONS } from '@intlayer/config/defaultValues';
import { normalizePath, resolveDirectory } from '@intlayer/config/utils';
import fg from 'fast-glob';
import {
  type ExclusionContext,
  getExclusionGlobs,
  isPathExcluded,
} from './excludedPath';
import {
  compilePathPattern,
  getStaticDirectory,
  type PathPattern,
  toGlob,
} from './pathPattern';
import {
  ANY_DECLARATION_PATTERN,
  type ResolvedContentRule,
} from './resolveContentRules';

/** Directory content declarations are searched in. */
export type ContentSource = {
  /** Absolute path, with `/` separators. */
  directory: string;
  /** Files of the directory that are content declarations. */
  pattern: PathPattern;
};

const PACKAGE_EXPRESSION = /^((?:@[^/]+\/)?[^/]+)(?:\/(.+))?$/;

/**
 * Directory a pattern starts from: in the project, or in an installed
 * package when the path has no prefix and is not found in the project.
 */
const getSourceDirectory = (
  path: unknown,
  staticDirectory: string,
  baseDir: string
): string => {
  const directory = resolve(baseDir, staticDirectory);
  const hasPrefix = typeof path !== 'string' || /^[./]/.test(path);

  if (hasPrefix || staticDirectory === '' || existsSync(directory)) {
    return directory;
  }

  const [, packageName, subDirectory] =
    PACKAGE_EXPRESSION.exec(staticDirectory) ?? [];

  if (!packageName) return directory;

  if (!subDirectory) return resolveDirectory(packageName, baseDir);

  const packageDirectory = resolveDirectory(
    `${packageName}/package.json`,
    baseDir
  );

  return join(packageDirectory, subDirectory);
};

/**
 * Directories content declarations are searched in: the whole project, unless
 * rules without `code` list some with a glob (`/src/**\/*.content.*`).
 */
export const getContentSources = (
  rules: ResolvedContentRule[],
  baseDir: string
): ContentSource[] => {
  const declarationRules = rules.filter(
    ({ content, index }) => index !== -1 && content?.kind === 'declaration'
  );
  const isLimited = declarationRules.some(
    ({ code, content }) =>
      code === undefined &&
      typeof content?.path === 'string' &&
      content.path.includes('*') &&
      content.path !== ANY_DECLARATION_PATTERN
  );

  if (!isLimited) {
    return [
      {
        directory: normalizePath(resolve(baseDir)),
        pattern: compilePathPattern(ANY_DECLARATION_PATTERN),
      },
    ];
  }

  const sources = new Map<string, ContentSource>();
  // Destinations of the extraction and of the translations are read too
  const contentPaths = rules
    .filter(({ index }) => index !== -1)
    .flatMap(({ content, fill }) => [content, ...Object.values(fill)]);

  for (const contentPath of contentPaths) {
    if (!contentPath || contentPath.kind !== 'declaration') continue;
    if (contentPath.path === ANY_DECLARATION_PATTERN) continue;

    for (const { source } of contentPath.patterns) {
      const staticDirectory = getStaticDirectory(source);
      const directory = normalizePath(
        getSourceDirectory(contentPath.path, staticDirectory, baseDir)
      );
      const pattern = source
        .replace(/^(?:\.\/)+/, '')
        .slice(staticDirectory.length)
        .replace(/^\/+/, '');

      sources.set(`${directory}/${pattern}`, {
        directory,
        pattern: compilePathPattern(pattern),
      });
    }
  }

  return [...sources.values()];
};

const hasDeclarationExtension = (filePath: string): boolean =>
  FILE_EXTENSIONS.some((extension) => filePath.endsWith(extension));

/**
 * Whether a file is a content declaration of the project.
 *
 * @param filePath - Absolute path.
 */
export const isContentDeclarationFile = (
  filePath: string,
  sources: ContentSource[],
  exclusionContext: Pick<ExclusionContext, 'baseDir' | 'excludedPath'>
): boolean =>
  hasDeclarationExtension(filePath) &&
  sources.some(({ directory, pattern }) => {
    const relativePath = normalizePath(relative(directory, filePath));

    return (
      !relativePath.startsWith('../') &&
      pattern.expression.test(relativePath) &&
      !isPathExcluded(filePath, { ...exclusionContext, directory })
    );
  });

/** Lists the content declarations of the sources, as absolute paths. */
export const listContentDeclarations = async (
  sources: ContentSource[],
  exclusionContext: Pick<ExclusionContext, 'baseDir' | 'excludedPath'>
): Promise<string[]> => {
  const ignore = getExclusionGlobs(exclusionContext.excludedPath);
  const filePaths = await Promise.all(
    sources.map(async ({ directory, pattern }) => {
      // Matched from the directory: its own parents are never excluded
      const sourceFilePaths = await fg(toGlob(pattern.source), {
        cwd: directory,
        ignore,
        absolute: true,
        dot: true,
      });

      return sourceFilePaths.filter(
        (filePath) =>
          hasDeclarationExtension(filePath) &&
          !isPathExcluded(filePath, { ...exclusionContext, directory })
      );
    })
  );

  return [...new Set(filePaths.flat())];
};
