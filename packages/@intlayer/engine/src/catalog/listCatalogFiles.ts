import { basename, extname, resolve } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import { colorizePath, getAppLogger } from '@intlayer/config/logger';
import { camelCaseToKebabCase, escapeRegExp } from '@intlayer/config/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import fg from 'fast-glob';
import { applyKeyPattern } from '../contentRules/componentRule';
import {
  getExclusionGlobs,
  isPathExcluded,
} from '../contentRules/excludedPath';
import {
  type ContentFileMatch,
  findRuleForContentFile,
} from '../contentRules/findContentRule';
import {
  getStaticDirectory,
  matchPathPattern,
  toGlob,
} from '../contentRules/pathPattern';
import {
  KEY_SOURCE_VARIABLES,
  type ResolvedContentPath,
  type ResolvedContentRule,
  resolveContentRules,
} from '../contentRules/resolveContentRules';

/** A message file of the project, and the rule it follows. */
export type CatalogFile = ContentFileMatch & {
  /** Absolute path. */
  filePath: string;
  /** Path from the project root, with `/` separators. */
  relativePath: string;
  locale: Locale;
  /** Key of the dictionary, when the file holds a single one. */
  key: string;
};

const CONTENT_DECLARATION_EXPRESSION = /\.content\.[^./]+$/;

/** Key used when nothing names the dictionary. */
const UNNAMED_KEY = 'index';

const getFileKey = (
  relativePath: string,
  locale: string,
  { rule, pattern, contentPath }: ContentFileMatch
): string => {
  if (rule.fixedKey !== undefined) return rule.fixedKey;

  const variables = matchPathPattern(relativePath, pattern) ?? {};
  const keySource = KEY_SOURCE_VARIABLES.find(
    (name) => variables[name] !== undefined
  );

  // The path holds the final key
  if (keySource === 'key') return variables.key!;

  if (keySource) {
    return applyKeyPattern(rule.rule.key, {
      ...variables,
      key: camelCaseToKebabCase(variables[keySource]!),
    });
  }

  // The plugins do not read the name of the file
  if (rule.plugin) return UNNAMED_KEY;

  const name = basename(relativePath, extname(relativePath));
  const nameWithoutLocale = contentPath.isPerLocale
    ? name
        .replace(new RegExp(`(^|[._-])${escapeRegExp(locale)}(?=$|[._-])`), '')
        .replace(/^[._-]+|[._-]+$/g, '')
    : name;

  return nameWithoutLocale || rule.defaultKey || UNNAMED_KEY;
};

/**
 * Message file at a path, or `undefined` when no rule describes it.
 *
 * @param filePath - Absolute path, or path from the project root.
 */
export const getCatalogFile = (
  filePath: string,
  rules: ResolvedContentRule[],
  configuration: Pick<IntlayerConfig, 'system' | 'internationalization'>
): CatalogFile | undefined => {
  const { baseDir } = configuration.system;

  if (CONTENT_DECLARATION_EXPRESSION.test(filePath)) return undefined;

  const match = findRuleForContentFile(filePath, rules, baseDir);

  if (!match || match.contentPath.kind !== 'catalog') return undefined;

  const absolutePath = resolve(baseDir, filePath);
  const relativePath = match.relativePath;
  const locale = (match.pattern.locale ??
    match.rule.rule.locale ??
    configuration.internationalization.defaultLocale) as Locale;

  return {
    ...match,
    filePath: absolutePath,
    relativePath,
    locale,
    key: getFileKey(relativePath, locale, match),
  };
};

/** `content` and `fill` paths of the rules that designate message files. */
export const getCatalogPaths = (
  rules: ResolvedContentRule[]
): { rule: ResolvedContentRule; contentPath: ResolvedContentPath }[] =>
  rules
    .filter(({ index }) => index !== -1)
    .flatMap((rule) =>
      [...new Set([rule.content, ...Object.values(rule.fill)])].flatMap(
        (contentPath) =>
          contentPath && contentPath.kind === 'catalog'
            ? [{ rule, contentPath }]
            : []
      )
    );

/** Rules already reported as matching no file, by label. */
const reportedRules = new WeakMap<ResolvedContentRule, true>();

const warnUnmatchedRules = (
  rules: ResolvedContentRule[],
  files: CatalogFile[],
  configuration: IntlayerConfig
): void => {
  const matchedRules = new Set(files.map(({ rule }) => rule));

  for (const rule of rules) {
    const isExpected =
      rule.index !== -1 &&
      rule.content?.kind === 'catalog' &&
      // Extracted content creates the files
      rule.code === undefined;

    if (!isExpected || matchedRules.has(rule) || reportedRules.has(rule)) {
      continue;
    }

    reportedRules.set(rule, true);
    const [pattern] = rule.content!.patterns;

    getAppLogger(configuration)(
      `No file matches ${rule.label}: ${colorizePath(pattern?.source ?? '')}`,
      { level: 'warn' }
    );
  }
};

/**
 * Lists the message files of the project, in one walk of each directory the
 * rules name, whatever the number of rules.
 */
export const listCatalogFiles = async (
  configuration: IntlayerConfig
): Promise<CatalogFile[]> => {
  const rules = await resolveContentRules(configuration);
  const patterns = new Set(
    getCatalogPaths(rules).flatMap(({ contentPath }) =>
      contentPath.patterns.map(({ source }) => source)
    )
  );

  if (patterns.size === 0) return [];

  const { baseDir } = configuration.system;
  const excludedPath = configuration.system?.excludedPath ?? EXCLUDED_PATHS;
  const ignore = getExclusionGlobs(excludedPath);
  const globsByDirectory = new Map<string, string[]>();

  // An explicit directory wins over the exclusion that contains it (`dist`)
  for (const pattern of patterns) {
    const directory = getStaticDirectory(pattern);
    const globs = globsByDirectory.get(directory) ?? [];

    globs.push(
      toGlob(directory ? pattern.slice(directory.length + 1) : pattern)
    );
    globsByDirectory.set(directory, globs);
  }

  const filePaths = await Promise.all(
    [...globsByDirectory].map(async ([relativeDirectory, globs]) => {
      const directory = resolve(baseDir, relativeDirectory);
      const directoryFilePaths = await fg(globs, {
        cwd: directory,
        ignore,
        absolute: true,
        dot: true,
      });

      return directoryFilePaths.filter(
        (filePath) =>
          !isPathExcluded(filePath, { baseDir, directory, excludedPath })
      );
    })
  );

  const files = [...new Set(filePaths.flat())].sort().flatMap((filePath) => {
    const file = getCatalogFile(filePath, rules, configuration);

    return file ? [file] : [];
  });

  warnUnmatchedRules(rules, files, configuration);

  return files;
};
