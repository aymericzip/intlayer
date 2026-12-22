import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeKey } from '@intlayer/config/logger';
import { getVariantIds } from '@intlayer/core/dictionaryManipulator';
import { getFlagContentVariant } from '@intlayer/core/flags';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { ExperimentsConfig, FlagsConfig } from '@intlayer/types/flag';

/** Mismatch between a flag and a dictionary that follows it. */
export type FlagContentIssue =
  | { kind: 'unknown-dictionary'; dictionaryKey: string; flagKey: string }
  | {
      kind: 'missing-variant';
      dictionaryKey: string;
      flagKey: string;
      /** Value of the flag without a variant. */
      value: boolean | string;
      variant: string;
    };

/**
 * Checks the dictionaries of `experiments.<key>.dictionaries`: each exists and
 * declares a variant for every value of its flag. A missing variant serves
 * the default content, so both arms of a test would show the same text.
 *
 * @param flags - The `flags` of the configuration.
 * @param experiments - The `experiments` of the configuration.
 * @param dictionariesByKey - Built dictionaries, every declaration of a key.
 */
export const checkFlagContent = (
  flags: FlagsConfig | undefined,
  experiments: ExperimentsConfig | undefined,
  dictionariesByKey: Record<string, readonly Dictionary[]>
): FlagContentIssue[] => {
  const issues: FlagContentIssue[] = [];
  const checkedDictionaries = new Set<string>();

  for (const experiment of Object.values(experiments ?? {})) {
    const flag = flags?.[experiment.flag];

    if (!flag) continue;

    const values: (boolean | string)[] =
      flag.type === 'boolean' ? [true] : [...flag.values];

    for (const dictionaryKey of experiment.dictionaries ?? []) {
      if (checkedDictionaries.has(dictionaryKey)) continue;
      checkedDictionaries.add(dictionaryKey);

      const declarations = dictionariesByKey[dictionaryKey];

      if (!declarations?.length) {
        issues.push({
          kind: 'unknown-dictionary',
          dictionaryKey,
          flagKey: experiment.flag,
        });
        continue;
      }

      const variantIds = new Set(
        declarations.flatMap(
          (dictionary) => getVariantIds(dictionary.variant) ?? []
        )
      );

      for (const value of values) {
        const variant = getFlagContentVariant(experiment.flag, value);

        if (variant !== undefined && !variantIds.has(variant)) {
          issues.push({
            kind: 'missing-variant',
            dictionaryKey,
            flagKey: experiment.flag,
            value,
            variant,
          });
        }
      }
    }
  }

  return issues;
};

/**
 * Message of an issue, for the terminal.
 *
 * @param issue - Issue found by `checkFlagContent`.
 */
export const formatFlagContentIssue = (issue: FlagContentIssue): string =>
  issue.kind === 'unknown-dictionary'
    ? `The dictionary ${colorizeKey(issue.dictionaryKey)} follows the flag ${colorizeKey(issue.flagKey)} but is not declared`
    : `The dictionary ${colorizeKey(issue.dictionaryKey)} has no variant ${colorizeKey(issue.variant)} for the value ${colorize(JSON.stringify(issue.value), ANSIColors.BLUE)} of the flag ${colorizeKey(issue.flagKey)}: these visitors see the default content`;
