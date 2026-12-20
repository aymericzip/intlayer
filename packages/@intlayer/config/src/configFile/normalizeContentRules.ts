import type {
  ContentConfig,
  ContentRule,
  CustomIntlayerConfig,
} from '@intlayer/types/config';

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
