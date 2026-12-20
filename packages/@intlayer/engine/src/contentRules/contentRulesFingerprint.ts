import { PLACEHOLDER_VALUES } from './contentPath';
import type {
  ResolvedContentPath,
  ResolvedContentRule,
} from './resolveContentRules';

const describePath = (contentPath: ResolvedContentPath | false | undefined) =>
  contentPath && {
    patterns: contentPath.patterns.map(({ source, locale }) => [
      source,
      locale,
    ]),
    syntax: contentPath.syntax,
    splitKeys: contentPath.splitKeys,
  };

/**
 * Text that changes with what a rule does. The rule itself may hold
 * functions, which are lost once serialized.
 */
export const getContentRuleFingerprint = ({
  rule,
  code,
  content,
  fill,
  isReadOnly,
  priority,
}: ResolvedContentRule): string =>
  JSON.stringify({
    code: code && [
      code.include.map(({ source }) => source),
      code.exclude.map(({ source }) => source),
    ],
    content: describePath(content),
    fill: Object.entries(fill).map(([locale, contentPath]) => [
      locale,
      describePath(contentPath),
    ]),
    key:
      typeof rule.key === 'function' ? rule.key(PLACEHOLDER_VALUES) : rule.key,
    isReadOnly,
    priority,
  });

/** Text that changes with what the rules of a project do. */
export const getContentRulesFingerprint = (
  rules: ResolvedContentRule[]
): string => rules.map(getContentRuleFingerprint).join('\n');
