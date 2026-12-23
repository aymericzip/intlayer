import { isAbsolute, relative } from 'node:path';
import {
  DECLARATION_FORMATS,
  hasDeclarationExtension,
  normalizePath,
} from '@intlayer/config/utils';
import { isPathExcluded } from './excludedPath';
import {
  compareSpecificity,
  findMostSpecificMatch,
  getStaticDirectory,
  type PathPattern,
} from './pathPattern';
import {
  type ContentRulesConfiguration,
  type ResolvedContentPath,
  type ResolvedContentRule,
  type ContentRuleField,
  getRulesSuffixes,
  resolveContentRules,
} from './resolveContentRules';

/** A rule applying to a file, with the pattern that matched. */
export type ContentRuleMatch<
  Pattern extends PathPattern = PathPattern,
  Rule extends CodeRule = ResolvedContentRule,
> = {
  rule: Rule;
  pattern: Pattern;
};

/** What tells the components a rule applies to. */
type CodeRule = Pick<ResolvedContentRule, 'index' | 'code' | 'exclude'>;

/** A rule holding a content file. */
export type ContentFileMatch = ContentRuleMatch<
  ResolvedContentPath['patterns'][number]
> & {
  /** Field of the rule whose path designates the file. */
  field: ContentRuleField;
  contentPath: ResolvedContentPath;
  /** Path of the file from the project root. */
  relativePath: string;
};

const toRelativePath = (filePath: string, baseDir: string): string =>
  normalizePath(isAbsolute(filePath) ? relative(baseDir, filePath) : filePath);

/**
 * Whether the `exclude` of a rule leaves out a file a pattern matched. The
 * directory the pattern starts from wins over the exclusion containing it.
 */
const isExcludedByRule = (
  relativePath: string,
  pattern: PathPattern,
  { exclude }: Pick<CodeRule, 'exclude'>,
  baseDir: string
): boolean =>
  isPathExcluded(relativePath, {
    baseDir,
    directory: getStaticDirectory(pattern.source),
    excludedPath: exclude,
  });

/** Most precise rule first, the fallback one last. */
const sortMatches = <Match extends ContentRuleMatch<PathPattern, CodeRule>>(
  matches: Match[]
): Match[] =>
  [...matches].sort((first, second) => {
    const isFirstFallback = first.rule.index === -1;

    if (isFirstFallback !== (second.rule.index === -1)) {
      return isFirstFallback ? 1 : -1;
    }

    return (
      compareSpecificity(
        second.pattern.specificity,
        first.pattern.specificity
      ) || second.rule.index - first.rule.index
    );
  });

/**
 * Matches of a file, the most precise first, when the most precise rule keeps
 * it: a broader rule never takes back a file a closer one leaves out.
 */
const keepClosestMatches = <
  Match extends ContentRuleMatch<PathPattern, CodeRule>,
>(
  matches: Match[],
  relativePath: string,
  baseDir: string
): Match[] => {
  const isExcluded = ({ pattern, rule }: Match) =>
    isExcludedByRule(relativePath, pattern, rule, baseDir);
  const sortedMatches = sortMatches(matches);
  const [closestMatch] = sortedMatches;

  if (!closestMatch || isExcluded(closestMatch)) return [];

  return sortedMatches.filter((match) => !isExcluded(match));
};

/** Whether the first two rules are equally precise: their order decided. */
export const hasAmbiguousMatch = (
  matches: ContentRuleMatch<PathPattern, CodeRule>[]
): boolean => {
  const [first, second] = matches;

  return (
    first !== undefined &&
    second !== undefined &&
    second.rule.index !== -1 &&
    compareSpecificity(
      first.pattern.specificity,
      second.pattern.specificity
    ) === 0
  );
};

/**
 * Rules applying to a component, the most precise first. Empty when the most
 * precise rule leaves the component out with its `exclude`.
 *
 * @param componentPath - Path of the component, absolute or from the project
 * root.
 * @param rules - Rules of `resolveContentRules`.
 * @param baseDir - Project root.
 */
export const findRulesForComponent = <Rule extends CodeRule>(
  componentPath: string,
  rules: Rule[],
  baseDir: string
): ContentRuleMatch<PathPattern, Rule>[] => {
  const relativePath = toRelativePath(componentPath, baseDir);

  return keepClosestMatches(
    rules.flatMap((rule) => {
      const pattern = findMostSpecificMatch(
        relativePath,
        rule.code?.include ?? []
      );

      return pattern ? [{ rule, pattern }] : [];
    }),
    relativePath,
    baseDir
  );
};

/**
 * Rule receiving the content extracted from a component: the one whose
 * `code` is the most precise, the fallback rule otherwise.
 */
export const findRuleForComponent = (
  componentPath: string,
  rules: ResolvedContentRule[],
  baseDir: string
): ResolvedContentRule =>
  findRulesForComponent(componentPath, rules, baseDir)[0]?.rule ??
  rules.at(-1)!;

/**
 * Rules whose `content` or `fill` designates a content file, the most precise
 * first. Empty when the most precise rule leaves the file out.
 *
 * @param filePath - Path of the file, absolute or from the project root.
 * @param rules - Rules of `resolveContentRules`.
 * @param baseDir - Project root.
 */
export const findRulesForContentFile = (
  filePath: string,
  rules: ResolvedContentRule[],
  baseDir: string
): ContentFileMatch[] => {
  const relativePath = toRelativePath(filePath, baseDir);

  return keepClosestMatches(
    rules.flatMap((rule) => {
      const contentPaths = new Map<ResolvedContentPath, ContentRuleField>();

      if (rule.content) contentPaths.set(rule.content, 'content');

      for (const fill of Object.values(rule.fill)) {
        if (fill) contentPaths.set(fill, 'fill');
      }

      const matches = [...contentPaths].flatMap(([contentPath, field]) => {
        const pattern = findMostSpecificMatch(
          relativePath,
          contentPath.patterns
        );

        return pattern
          ? [{ rule, pattern, field, contentPath, relativePath }]
          : [];
      });

      return sortMatches(matches).slice(0, 1);
    }),
    relativePath,
    baseDir
  );
};

/** Rule a content file belongs to, the fallback one excluded. */
export const findRuleForContentFile = (
  filePath: string,
  rules: ResolvedContentRule[],
  baseDir: string
): ContentFileMatch | undefined =>
  findRulesForContentFile(filePath, rules, baseDir).find(
    ({ rule }) => rule.index !== -1
  );

/**
 * Whether a file is a content declaration: named as one, unless its rule
 * describes message files with the same suffix (`./{{key}}.i18n.json`).
 *
 * @param filePath - Path of the file, absolute or from the project root.
 * @param match - Rule the file belongs to.
 */
export const isDeclarationMatch = (
  filePath: string,
  match: Pick<ContentFileMatch, 'contentPath' | 'pattern'> | undefined,
  rules: ResolvedContentRule[]
): boolean => {
  const suffix = getRulesSuffixes(rules).find((declarationSuffix) =>
    DECLARATION_FORMATS.some((format) =>
      filePath.endsWith(`${declarationSuffix}${format}`)
    )
  );

  return (
    suffix !== undefined &&
    !(
      match?.contentPath.kind === 'catalog' &&
      match.pattern.source.includes(`${suffix}.`)
    )
  );
};

/**
 * Whether a file is a content declaration Intlayer may add metadata to (`id`
 * of the CMS…): message files hold none, and `readOnly` ones are left as is.
 */
export const isWritableDeclaration = async (
  filePath: string | undefined,
  configuration: ContentRulesConfiguration
): Promise<boolean> => {
  if (
    !filePath ||
    !hasDeclarationExtension(filePath, configuration.content?.rules)
  ) {
    return false;
  }

  const rules = await resolveContentRules(configuration);
  const match = findRuleForContentFile(
    filePath,
    rules,
    configuration.system.baseDir
  );

  return !match?.rule.isReadOnly;
};
