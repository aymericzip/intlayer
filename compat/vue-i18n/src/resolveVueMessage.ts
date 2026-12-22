import {
  interpolateMessage,
  type MessageValues,
  resolveMessageNode,
} from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { isVueChoiceMessage, VUE_CHOICE_PARTS } from './vueChoice';

/**
 * Splits a vue-i18n choice message (`'no car | one car | {count} cars'`)
 * into its parts, honoring escaped pipes (`\|`).
 */
export const splitChoices = (message: string): string[] =>
  message.split(/(?<!\\)\|/).map((part) => part.replace(/\\\|/g, '|').trim());

/**
 * vue-i18n's default choice rule:
 * - 2 choices: `1 | other` — 0 picks `other`, 1 picks the first part
 * - 3+ choices: `0 | 1 | other`
 */
export const getChoiceIndex = (
  choice: number,
  choicesLength: number
): number => {
  const absoluteChoice = Math.abs(choice);

  if (choicesLength === 2) {
    return absoluteChoice ? (absoluteChoice > 1 ? 1 : 0) : 1;
  }

  return absoluteChoice ? Math.min(absoluteChoice, 2) : 0;
};

/** Picks the choice index of a pipe message: `(choice, choicesLength)`. */
export type ChoiceRule = (choice: number, choicesLength: number) => number;

/** vue-i18n's per-call `t()` options (the last object argument). */
export type TranslateOptions = {
  /** Locale to translate in, instead of the composer's. */
  locale?: string;
  /** Default message, or `true` to use the key. */
  default?: string | boolean;
  /** Plural choice count. */
  plural?: number;
  /** HTML-escape interpolation values for this call. */
  escapeParameter?: boolean;
  [option: string]: unknown;
};

/** Arguments parsed from vue-i18n's polymorphic `t()` signatures. */
export type ParsedTranslateArguments = {
  /** Named (`{name}`) or list (`{0}`) interpolation values. */
  values: MessageValues;
  /** Plural choice count, when a number argument was provided. */
  count?: number;
  /** Default message, when a string argument was provided. */
  defaultMessage?: string;
  /** Per-call options, when an object follows the values or the count. */
  options: TranslateOptions;
};

/**
 * Parses vue-i18n's polymorphic `t()` arguments:
 * `t(key)`, `t(key, count)`, `t(key, defaultMsg)`, `t(key, list)`,
 * `t(key, named)`, `t(key, named, count)`, `t(key, list, count)`, …
 */
export const parseTranslateArguments = (
  args: unknown[]
): ParsedTranslateArguments => {
  const parsed: ParsedTranslateArguments = { values: {}, options: {} };

  args.forEach((arg, index) => {
    if (typeof arg === 'number') {
      parsed.count = arg;
    } else if (typeof arg === 'string') {
      parsed.defaultMessage = arg;
    } else if (Array.isArray(arg)) {
      // List interpolation: ['a', 'b'] → { 0: 'a', 1: 'b' }
      parsed.values = { ...arg.map(String) } as unknown as MessageValues;
    } else if (typeof arg === 'object' && arg !== null) {
      // The first argument holds values; an object after it holds options.
      if (index > 0) {
        parsed.options = arg as TranslateOptions;
        return;
      }
      const objectArg = arg as MessageValues & { plural?: number };
      parsed.values = objectArg;
      if (typeof objectArg.plural === 'number') {
        parsed.count = objectArg.plural;
      }
    }
  });

  const { options } = parsed;
  if (typeof options.plural === 'number') parsed.count = options.plural;
  if (typeof options.default === 'string') {
    parsed.defaultMessage = options.default;
  }

  return parsed;
};

/**
 * Resolves a raw dictionary value the vue-i18n way: pipe-separated choice
 * messages (positional rule, not CLDR), named `{name}` and list `{0}`
 * interpolation, and intlayer nodes (`insert`, `plural`, `enu`) produced by
 * dictionaries built with `format: 'vue-i18n'`.
 */
export const resolveVueMessage = (
  value: unknown,
  values: MessageValues,
  count: number | undefined,
  locale: LocalesValues,
  choiceRule: ChoiceRule = getChoiceIndex
): string => {
  const interpolationValues: MessageValues = { ...values };
  if (count !== undefined) {
    interpolationValues.count ??= count;
    interpolationValues.n ??= count;
  }

  if (typeof value === 'string') {
    let message = value;

    if (/(?<!\\)\|/.test(message)) {
      const parts = splitChoices(message);
      message = parts[choiceRule(count ?? 1, parts.length)] ?? message;
    }

    return interpolateMessage(message, interpolationValues, locale);
  }

  // A pipe message of a `vue-i18n` dictionary: the form is picked by
  // position, as in the string branch above
  const selectedMessage = isVueChoiceMessage(value)
    ? value[VUE_CHOICE_PARTS][
        choiceRule(count ?? 1, value[VUE_CHOICE_PARTS].length)
      ]
    : value;

  const resolved = resolveMessageNode(
    selectedMessage,
    interpolationValues,
    locale
  );

  return typeof resolved === 'string' ? resolved : String(resolved ?? '');
};
