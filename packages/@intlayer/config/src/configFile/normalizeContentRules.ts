import type {
  ContentConfig,
  ContentRule,
  CustomIntlayerConfig,
  ResolvedContentConfig,
} from '@intlayer/types/config';
import { getCodeDirectories, getProjectExclude } from '../utils/codePattern';

const isRuleList = (
  content: ContentConfig
): content is readonly ContentRule[] => Array.isArray(content);

/**
 * Turns the `content` of a configuration file into a list of rules: a single
 * rule is wrapped, and nothing means one default rule.
 *
 * @example
 * normalizeContentRules(undefined); // [{}]
 * normalizeContentRules({ format: 'next-intl' }); // [{ format: 'next-intl' }]
 */
export const normalizeContentRules = (
  content: ContentConfig | undefined | null
): ContentRule[] => {
  if (!content) return [{}];

  return isRuleList(content) ? [...content] : [content];
};

/**
 * Resolves the `content` of a configuration: its rules, what the rest of the
 * project leaves out, and the directories of the code.
 *
 * @param content - `content` of the configuration file.
 * @param baseDir - Project root.
 */
export const resolveContentConfig = (
  content: ContentConfig | undefined | null,
  baseDir: string
): ResolvedContentConfig => {
  const rules = normalizeContentRules(content);

  return {
    rules,
    exclude: getProjectExclude(rules),
    codeDirectories: getCodeDirectories(rules, baseDir),
  };
};

/**
 * Normalizes the `content` of a configuration, when it declares one. Applied
 * to each file before presets are merged: the rules of a project replace
 * those of its preset, while two objects would be merged field by field.
 */
export const withNormalizedContentRules = <
  Configuration extends CustomIntlayerConfig | undefined,
>(
  configuration: Configuration
): Configuration =>
  configuration?.content
    ? {
        ...configuration,
        content: normalizeContentRules(configuration.content),
      }
    : configuration;
