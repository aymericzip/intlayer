import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getComponentContentLocation } from './contentLocation';
import {
  type ContentRuleMatch,
  findRulesForComponent,
  findRulesForContentFile,
} from './findContentRule';
import { compareSpecificity, type PathPattern } from './pathPattern';
import {
  type ContentRuleField,
  type ResolvedContentRule,
  resolveContentRules,
} from './resolveContentRules';

/** A rule matching the file, with why it was retained or not. */
export type ExplainedRuleMatch = {
  /** `content[1] (name)`, or `fallback rule`. */
  label: string;
  /** Pattern of the rule that matched, from the project root. */
  pattern: string;
  /** Why the rule is not the one applied, undefined for the applied one. */
  rejection?: 'less-precise' | 'equally-precise' | 'fallback';
};

/** What the content rules do with a component. */
export type ComponentExplanation = {
  kind: 'component';
  /** Retained rule first, then the rejected ones. */
  matches: ExplainedRuleMatch[];
  /** Dictionary key of the component. */
  key: string;
  /** Files its content goes to, by locale. */
  contentFiles: { locales: Locale[]; filePath: string }[];
  /** Why the content cannot be written, if it cannot. */
  error?: string;
};

/** What the content rules do with a content file. */
export type ContentFileExplanation = {
  kind: 'content';
  /** Retained rule first, then the rejected ones. */
  matches: (ExplainedRuleMatch & { field: ContentRuleField })[];
  syntax: string;
  splitKeys: ResolvedContentRule['splitKeys'];
  isReadOnly: boolean;
};

const getLabel = (rule: ResolvedContentRule): string =>
  rule.index === -1 ? 'fallback rule' : rule.label;

/** Labels a list of matches, the most precise first. */
const explainMatches = <Match extends ContentRuleMatch<PathPattern>>(
  matches: Match[]
): (ExplainedRuleMatch & { match: Match })[] =>
  matches.map((match, position) => {
    const [first] = matches;
    const isRetained = position === 0;
    const isEquallyPrecise =
      first !== undefined &&
      compareSpecificity(
        first.pattern.specificity,
        match.pattern.specificity
      ) === 0;

    return {
      match,
      label: getLabel(match.rule),
      pattern: match.pattern.source,
      ...(!isRetained && {
        rejection:
          match.rule.index === -1
            ? ('fallback' as const)
            : isEquallyPrecise
              ? ('equally-precise' as const)
              : ('less-precise' as const),
      }),
    };
  });

/**
 * Explains which content rule applies to a file and why: the matching rules,
 * the most precise first, then the key and destination of a component, or
 * the syntax of a content file.
 *
 * @param filePath - Absolute path of a component or of a content file.
 * @param key - Dictionary key of a component, named after it.
 * @param componentName - Name of a component, if known.
 */
export const explainContentRule = async (
  filePath: string,
  configuration: IntlayerConfig,
  { key, componentName }: { key: string; componentName?: string }
): Promise<ComponentExplanation | ContentFileExplanation> => {
  const { baseDir } = configuration.system;
  const rules = await resolveContentRules(configuration);
  const contentFileMatches = findRulesForContentFile(filePath, rules, baseDir);
  const [contentFileMatch] = contentFileMatches;

  if (contentFileMatch && contentFileMatch.rule.index !== -1) {
    return {
      kind: 'content',
      matches: explainMatches(contentFileMatches).map(
        ({ match, ...explained }) => ({ ...explained, field: match.field })
      ),
      syntax: contentFileMatch.contentPath.syntax,
      splitKeys: contentFileMatch.contentPath.splitKeys,
      isReadOnly: contentFileMatch.rule.isReadOnly,
    };
  }

  const fallbackRule = rules.find(({ index }) => index === -1)!;
  const componentMatches = findRulesForComponent(filePath, rules, baseDir);

  if (componentMatches.length === 0) {
    // The rule that would apply without its `exclude`
    const [closestMatch] = findRulesForComponent(
      filePath,
      rules.map((rule) => ({ ...rule, exclude: [] })),
      baseDir
    );

    return {
      kind: 'component',
      matches: [],
      key,
      contentFiles: [],
      error: `Left out by the \`exclude\` of ${getLabel(closestMatch?.rule ?? fallbackRule)}: no content is extracted from it.`,
    };
  }
  const matches = explainMatches(componentMatches).map(
    ({ match: _match, ...explained }) => explained
  );

  if (!componentMatches.some(({ rule }) => rule.index === -1)) {
    matches.push({
      label: getLabel(fallbackRule),
      pattern: '**/*',
      ...(matches.length > 0 && { rejection: 'fallback' as const }),
    });
  }

  const contentFiles = new Map<string, Locale[]>();

  try {
    for (const locale of new Set(configuration.internationalization.locales)) {
      const location = await getComponentContentLocation(
        { componentPath: filePath, componentName, key, locale },
        configuration
      );

      contentFiles.set(location.filePath, [
        ...(contentFiles.get(location.filePath) ?? []),
        locale,
      ]);

      if (!location.isPerLocale) break;
    }
  } catch (error) {
    return {
      kind: 'component',
      matches,
      key,
      contentFiles: [],
      error: (error as Error).message,
    };
  }

  return {
    kind: 'component',
    matches,
    key,
    contentFiles: [...contentFiles].map(([contentFilePath, locales]) => ({
      locales,
      filePath: contentFilePath,
    })),
  };
};
