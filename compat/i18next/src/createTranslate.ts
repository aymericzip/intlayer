import { resolveMessageNodeToString } from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { InitOptions, TOptions } from 'i18next';
import { type SelectorOptions, toTranslationKey } from './keyFromSelector';
import {
  buildKeyCandidates,
  getInterpolationValues,
  getMissingKey,
  type MissingKeyOptions,
  type ResolveTranslationParams,
  resolveTranslation,
} from './resolveTranslation';

/** What a `t()` translates with. */
export type TranslateContext = {
  /** Language of the call, unless it passes `lng`. */
  locale: LocalesValues;
  /** Namespaces searched for a key without `ns:` prefix. */
  namespace: string | readonly string[];
  /** `init()` options of the instance: separators, `fallbackNS`, … */
  instanceOptions?: InitOptions;
  /** Prefix of every key, or a selector designating it. */
  keyPrefix?: unknown;
  /** Whether values are HTML-escaped (default `false`); a call may override it. */
  escapeValue?: boolean;
  /** See {@link ResolveTranslationParams.dictionaryContent}. */
  dictionaryContent?: unknown;
};

/** A `t()`, before it is typed against a dictionary. */
export type TranslateFunction = (
  key: unknown,
  optionsOrDefaultValue?: unknown,
  extraOptions?: unknown
) => unknown;

/** The options of `t(key, options)` or `t(key, 'Default', options)`. */
const toTranslateOptions = (
  optionsOrDefaultValue: unknown,
  extraOptions: unknown
): TOptions | undefined =>
  typeof optionsOrDefaultValue === 'string'
    ? {
        defaultValue: optionsOrDefaultValue,
        ...(extraOptions as TOptions | undefined),
      }
    : ((optionsOrDefaultValue ?? undefined) as TOptions | undefined);

/** Adds the `init()` options that apply to each call under the call's ones. */
const withInstanceOptions = (
  options: TOptions | undefined,
  instanceOptions: InitOptions | undefined
): TOptions | undefined => {
  const { returnObjects, joinArrays, interpolation } = instanceOptions ?? {};
  const defaultVariables = interpolation?.defaultVariables;

  if (!returnObjects && !joinArrays && !defaultVariables) return options;

  return {
    ...(returnObjects && { returnObjects }),
    ...(joinArrays && { joinArrays }),
    ...defaultVariables,
    ...options,
  } as TOptions;
};

/** `defaultValue`, or its plural form (`defaultValue_other`) for the count. */
const getDefaultValue = (
  options: TOptions | undefined,
  locale: string
): unknown => {
  if (!options) return undefined;

  const optionValues = options as Record<string, unknown>;
  const count = typeof options.count === 'number' ? options.count : undefined;

  return buildKeyCandidates(
    'defaultValue',
    locale,
    count,
    undefined,
    options.ordinal === true
  )
    .map((optionName) => optionValues[optionName])
    .find((defaultValue) => defaultValue !== undefined);
};

/**
 * Creates the `resolveTranslation` params of a `t()`, with the instance
 * settings read as written so no option list is copied on its hot path.
 */
const createResolveParams = (
  {
    locale,
    namespace,
    instanceOptions,
    escapeValue,
    dictionaryContent,
  }: TranslateContext,
  key: string,
  options?: TOptions
): ResolveTranslationParams => ({
  locale,
  namespace,
  key,
  options,
  keySeparator: instanceOptions?.keySeparator as string | false | undefined,
  nsSeparator: instanceOptions?.nsSeparator as string | false | undefined,
  fallbackNamespaces: instanceOptions?.fallbackNS,
  escapeValue,
  dictionaryContent,
});

/** The key a `t()` reads: prefixed, with its selectors read. */
const toResolvedKey = (
  { namespace, instanceOptions, keyPrefix }: TranslateContext,
  key: unknown,
  options: TOptions | undefined
): string => {
  const readKey = (candidate: unknown): string =>
    typeof candidate === 'function'
      ? toTranslationKey(candidate, {
          ...(instanceOptions as SelectorOptions | undefined),
          ns: namespace,
          ...(options as SelectorOptions | undefined),
        })
      : String(candidate);

  return keyPrefix
    ? `${readKey(keyPrefix)}${instanceOptions?.keySeparator || '.'}${readKey(key)}`
    : readKey(key);
};

/**
 * Whether `t()` finds a translation, a list or a group for `key`: i18next's
 * `exists()`.
 */
export const hasTranslation = (
  context: TranslateContext,
  key: unknown,
  options?: TOptions
): boolean =>
  key !== undefined &&
  key !== null &&
  resolveTranslation(
    createResolveParams(context, toResolvedKey(context, key, options), {
      returnObjects: true,
      ...options,
    } as TOptions)
  ) !== undefined;

/**
 * Creates i18next's `t()`, shared by the instance, `getFixedT`, the
 * dictionary-bound variants and the react-i18next hooks: a key or a list of
 * keys (selectors included), then the `defaultValue` (plural forms included),
 * then the key itself.
 *
 * @param getContext - Read at each call, so a `t()` follows its instance.
 */
export const createTranslate =
  (getContext: () => TranslateContext): TranslateFunction =>
  (key, optionsOrDefaultValue, extraOptions) => {
    if (key === undefined || key === null) return '';

    const context = getContext();
    const { instanceOptions } = context;
    const options = withInstanceOptions(
      toTranslateOptions(optionsOrDefaultValue, extraOptions),
      instanceOptions
    );
    const locale = (options?.lng ?? context.locale) as LocalesValues;
    const isKeyShown = String(locale).toLowerCase() === 'cimode';
    let resolvedKey = '';

    for (const candidate of Array.isArray(key) ? key : [key]) {
      resolvedKey = toResolvedKey(context, candidate, options);

      const resolved = isKeyShown
        ? undefined
        : resolveTranslation(
            createResolveParams(context, resolvedKey, options)
          );
      if (resolved !== undefined) return resolved;
    }

    const missingKey = getMissingKey(
      resolvedKey,
      instanceOptions as MissingKeyOptions | undefined
    );
    if (isKeyShown) return missingKey;

    const defaultValue = getDefaultValue(options, String(locale));
    const fallback = defaultValue ?? missingKey;

    // A default value, and a sentence used as a key, get `{{name}}` /
    // `{{price, number}}` interpolation only; dialect constructs (`$t()`,
    // plural blocks) belong in dictionaries, where the build converts them —
    // parsing them here would ship the parser.
    const text =
      typeof fallback === 'string'
        ? resolveMessageNodeToString(
            fallback,
            getInterpolationValues(options, context.escapeValue),
            locale,
            undefined,
            'double-brace'
          )
        : fallback;
    const { parseMissingKeyHandler } = instanceOptions ?? {};

    return parseMissingKeyHandler
      ? parseMissingKeyHandler(
          missingKey,
          defaultValue === undefined ? undefined : (text as string),
          options
        )
      : text;
  };
