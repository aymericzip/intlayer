import { existsSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import {
  DEFAULT_DECLARATION_SUFFIX,
  normalizePath,
  resolveDirectory,
} from '@intlayer/config/utils';
import fg from 'fast-glob';
import {
  type ExclusionContext,
  getExclusionGlobs,
  isPathExcluded,
} from './excludedPath';
import { findRulesForContentFile, isDeclarationMatch } from './findContentRule';
import {
  compilePathPattern,
  getStaticDirectory,
  type PathPattern,
  toGlob,
} from './pathPattern';
import {
  getAnyDeclarationPattern,
  getRulesSuffixes,
  type ResolvedContentRule,
} from './resolveContentRules';

/** Directory content declarations are searched in. */
export type ContentSource = {
  /** Absolute path, with `/` separators. */
  directory: string;
  /** Files of the directory that are content declarations. */
  pattern: PathPattern;
  /** Paths left out below the directory: the `exclude` of the rule. */
  exclude: string[];
};

/** Stands for any file of a directory. */
const ANY_FILE_NAME = '\0';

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

type ContentPathSource = NonNullable<ResolvedContentRule['content']>;

/** Adds the directories the patterns of a declaration path start from. */
const addPathSources = (
  sources: Map<string, ContentSource>,
  contentPath: ContentPathSource,
  exclude: string[],
  baseDir: string,
  isSearched: (directory: string) => boolean
): void => {
  for (const { source } of contentPath.patterns) {
    const staticDirectory = getStaticDirectory(source);
    const directory = normalizePath(
      getSourceDirectory(contentPath.path, staticDirectory, baseDir)
    );

    if (!isSearched(directory)) continue;

    const pattern = source
      .replace(/^(?:\.\/)+/, '')
      .slice(staticDirectory.length)
      .replace(/^\/+/, '');

    sources.set(JSON.stringify([directory, pattern, exclude]), {
      directory,
      pattern: compilePathPattern(pattern),
      exclude,
    });
  }
};

/** A declaration path of a rule: where content is read, extracted, filled. */
type DeclarationPath = {
  contentPath: ContentPathSource;
  /** `exclude` of the rule. */
  exclude: string[];
  /** Whether the rule names components: the path follows their code. */
  hasCode: boolean;
};

const getDeclarationPaths = (
  rules: ResolvedContentRule[],
  projectPattern: string
): DeclarationPath[] =>
  rules
    .filter(({ index }) => index !== -1)
    .flatMap(({ code, content, exclude, fill }) =>
      [content, ...Object.values(fill)].flatMap((contentPath) =>
        contentPath &&
        contentPath.kind === 'declaration' &&
        contentPath.path !== projectPattern
          ? [{ contentPath, exclude, hasCode: code !== undefined }]
          : []
      )
    );

/**
 * Directories content declarations are searched in: the whole project, unless
 * rules without `code` list some with a glob (`/src/**\/*.content.*`). The
 * suffix of the whole project (`.content` by default) is searched
 * everywhere, the one of a more precise rule in the directories of this rule.
 *
 * The declarations next to code outside the project, such as a design system
 * a `code` pattern names, are searched next to that code, as those of a rule
 * that leaves out other paths than the rest of the project. Not in a build
 * output or a dependency (`dist`, `node_modules`): its declarations are
 * compiled copies.
 *
 * @param projectExclude - What the rest of the project leaves out.
 */
export const getContentSources = (
  rules: ResolvedContentRule[],
  baseDir: string,
  projectExclude: string[] = EXCLUDED_PATHS
): ContentSource[] => {
  const [defaultSuffix = DEFAULT_DECLARATION_SUFFIX] = getRulesSuffixes(rules);
  const projectPattern = getAnyDeclarationPattern(defaultSuffix);
  const declarationRules = rules.filter(
    ({ content, index }) => index !== -1 && content?.kind === 'declaration'
  );
  const isLimited = declarationRules.some(
    ({ code, content }) =>
      code === undefined &&
      typeof content?.path === 'string' &&
      content.path.includes('*') &&
      content.path !== projectPattern
  );
  const rootDirectory = normalizePath(resolve(baseDir));
  const getRelativeDirectory = (directory: string): string =>
    normalizePath(relative(rootDirectory, directory));
  const isOutOfProject = (directory: string): boolean => {
    const relativeDirectory = getRelativeDirectory(directory);

    return relativeDirectory.startsWith('../') || isAbsolute(relativeDirectory);
  };
  const hasProjectExclusions = (exclude: string[]): boolean =>
    exclude.length === projectExclude.length &&
    exclude.every((exclusion) => projectExclude.includes(exclusion));
  // Matched without the parents it climbs, `**/dist/**` applies anywhere
  const isCompiledCode = (directory: string, exclude: string[]): boolean =>
    isPathExcluded(
      `${getRelativeDirectory(directory).replace(/^(?:\.\.\/)+/, '')}/${ANY_FILE_NAME}`,
      { baseDir, excludedPath: exclude }
    );
  const sources = new Map<string, ContentSource>();

  if (!isLimited) {
    sources.set(rootDirectory, {
      directory: rootDirectory,
      pattern: compilePathPattern(projectPattern),
      exclude: projectExclude,
    });
  }

  // Destinations of the extraction and of the translations are read too
  for (const { contentPath, exclude, hasCode } of getDeclarationPaths(
    rules,
    projectPattern
  )) {
    // Every pattern of a path has its suffix
    const hasProjectSuffix = contentPath.patterns.every(({ source }) =>
      source.includes(`${defaultSuffix}.`)
    );

    addPathSources(sources, contentPath, exclude, baseDir, (directory) => {
      if (!hasCode) return isLimited;
      if (isCompiledCode(directory, exclude)) return false;

      // The project root already covers the code it holds, unless it leaves
      // out other paths
      return (
        isLimited ||
        !hasProjectSuffix ||
        isOutOfProject(directory) ||
        !hasProjectExclusions(exclude)
      );
    });
  }

  return [...sources.values()];
};

/** Where the declarations are searched, and the rules deciding on them. */
export type DeclarationContext = Pick<ExclusionContext, 'baseDir'> & {
  /** Rules of `resolveContentRules`. */
  rules: ResolvedContentRule[];
};

/**
 * Whether a file is a declaration the most precise rule designating it keeps:
 * a broader one does not take back a file it leaves out.
 */
const isKeptDeclaration = (
  filePath: string,
  { baseDir, rules }: DeclarationContext
): boolean => {
  const [closestMatch] = findRulesForContentFile(filePath, rules, baseDir);

  return (
    closestMatch !== undefined &&
    isDeclarationMatch(filePath, closestMatch, rules)
  );
};

/**
 * Whether a file is a content declaration of the project.
 *
 * @param filePath - Absolute path.
 */
export const isContentDeclarationFile = (
  filePath: string,
  sources: ContentSource[],
  context: DeclarationContext
): boolean =>
  isKeptDeclaration(filePath, context) &&
  sources.some(({ directory, pattern, exclude }) => {
    const relativePath = normalizePath(relative(directory, filePath));

    return (
      !relativePath.startsWith('../') &&
      pattern.expression.test(relativePath) &&
      !isPathExcluded(filePath, {
        baseDir: context.baseDir,
        directory,
        excludedPath: exclude,
      })
    );
  });

/** Lists the content declarations of the sources, as absolute paths. */
export const listContentDeclarations = async (
  sources: ContentSource[],
  context: DeclarationContext
): Promise<string[]> => {
  const { baseDir } = context;
  const filePaths = await Promise.all(
    sources.map(async ({ directory, pattern, exclude }) => {
      // Matched from the directory: its own parents are never excluded
      const sourceFilePaths = await fg(toGlob(pattern.source), {
        cwd: directory,
        ignore: getExclusionGlobs(exclude),
        absolute: true,
        dot: true,
      });

      return sourceFilePaths.filter(
        (filePath) =>
          !isPathExcluded(filePath, {
            baseDir,
            directory,
            excludedPath: exclude,
          })
      );
    })
  );

  return [...new Set(filePaths.flat())].filter((filePath) =>
    isKeptDeclaration(filePath, context)
  );
};
