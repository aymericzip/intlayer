import type { LocalesValues } from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';
import { getCachedIntl } from '../formatters';
import {
  findMatchingCondition,
  getEnumeration,
} from '../interpreter/getEnumeration';
import { getPlural } from '../interpreter/getPlural';
import { getSelect } from '../interpreter/getSelect';
import {
  DEFAULT_PLURAL_VARIABLE,
  type PluralContentState,
} from '../transpiler/plural/plural';
import { i18nextToIntlayerFormatter } from './i18next';
import { icuToIntlayerFormatter } from './ICU';
import { vueI18nToIntlayerFormatter } from './vue-i18n';

/**
 * Runtime counterpart of the `messageFormat` converters.
 *
 * The converters (`icuToIntlayerFormatter`, `i18nextToIntlayerFormatter`,
 * `vueI18nToIntlayerFormatter`) turn library-specific message syntax into
 * intlayer nodes (`insert`, `plural`, `enu`, `gender`, `html`). This module
 * resolves those nodes — or raw message strings — into a final string using
 * the provided interpolation values and locale.
 *
 * It is the mutualized resolution engine used by the compat adapter packages
 * (`@intlayer/i18next`, `@intlayer/next-intl`, `@intlayer/vue-i18n`, …).
 */

/** Message syntax dialect of the source i18n library. */
export type MessageFormatDialect = 'icu' | 'i18next' | 'vue-i18n';

/** Interpolation values passed alongside a translation lookup. */
export type MessageValues = Record<string, unknown>;

/** Internal enumeration metadata keys injected by the converters. */
const ENUMERATION_METADATA_KEYS = [
  '__intlayer_icu_var',
  '__intlayer_icu_ordinal',
  '__intlayer_vue_i18n_var',
] as const;

/**
 * Resolves a possibly-dotted path (`user.name`) inside the values object.
 */
const resolveValuePath = (values: MessageValues, path: string): unknown => {
  if (path in values) return values[path];

  let current: unknown = values;
  for (const part of path.split('.')) {
    if (
      current === null ||
      current === undefined ||
      typeof current !== 'object'
    ) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
};

/** Context handed to a {@link MessageArgumentFormatter}. */
export type MessageArgumentFormatterContext = {
  /** Active locale. */
  locale: LocalesValues;
  /** Third segment of the argument (`EUR` in `{price, currency, EUR}`). */
  style?: string;
};

/**
 * Formats an argument whose type is not built in, e.g. `currency` in
 * `{price, currency, EUR}`.
 */
export type MessageArgumentFormatter = (
  value: unknown,
  context: MessageArgumentFormatterContext
) => unknown;

/** Custom argument formatters, keyed by argument type. */
export type MessageArgumentFormatters = Record<
  string,
  MessageArgumentFormatter
>;

/** Argument types handled natively; custom formatters cannot override them. */
const BUILT_IN_ARGUMENT_TYPES = ['number', 'date', 'time'];

/**
 * Formats an ICU-style formatted argument (`{value, number, percent}`).
 * Types that are not built in go to the matching custom formatter, if any.
 */
const formatArgument = (
  value: unknown,
  type: string,
  style: string | undefined,
  locale: LocalesValues,
  formatters?: MessageArgumentFormatters
): string => {
  const customFormatter =
    !BUILT_IN_ARGUMENT_TYPES.includes(type) &&
    formatters &&
    Object.hasOwn(formatters, type)
      ? formatters[type]
      : undefined;

  if (customFormatter) {
    const formatted = customFormatter(value, { locale, style });
    return formatted === null || formatted === undefined
      ? ''
      : String(formatted);
  }

  try {
    if (type === 'number') {
      const numberValue = Number(value);
      if (style === 'percent') {
        return getCachedIntl('NumberFormat', locale, {
          style: 'percent',
        }).format(numberValue);
      }
      if (style === 'integer') {
        return getCachedIntl('NumberFormat', locale, {
          maximumFractionDigits: 0,
        }).format(numberValue);
      }
      return getCachedIntl('NumberFormat', locale).format(numberValue);
    }

    if (type === 'date' || type === 'time') {
      const dateValue =
        value instanceof Date ? value : new Date(value as string | number);
      const dateTimeStyle = (
        ['short', 'medium', 'long', 'full'].includes(style ?? '')
          ? style
          : type === 'date'
            ? 'medium'
            : 'short'
      ) as 'short' | 'medium' | 'long' | 'full';

      return getCachedIntl(
        'DateTimeFormat',
        locale,
        type === 'date'
          ? { dateStyle: dateTimeStyle }
          : { timeStyle: dateTimeStyle }
      ).format(dateValue);
    }
  } catch {
    // Fall through to the raw string representation below
  }

  return String(value);
};

/**
 * Placeholders read in plain strings: `'default'` reads `{{name}}`, `{name}`
 * and `{value, number}`; `'double-brace'` reads only `{{…}}`, like i18next,
 * which prints single braces (and ICU blocks) as text.
 */
export type MessageInterpolation = 'default' | 'double-brace';

/**
 * Interpolates a message template with values.
 *
 * Handles, in order:
 * 1. Intlayer insertions `{{name}}` (whitespace-tolerant, dotted paths),
 *    optionally formatted the i18next way (`{{price, number}}`)
 * 2. ICU formatted arguments `{value, number}` / `{ts, date, long}`
 * 3. Bare single-brace arguments `{name}` (ICU / vue-i18n simple args)
 *
 * With `'double-brace'` interpolation, only step 1 runs.
 */
export const interpolateMessage = (
  template: string,
  values: MessageValues = {},
  locale: LocalesValues = 'en' as LocalesValues,
  formatters?: MessageArgumentFormatters,
  interpolation: MessageInterpolation = 'default'
): string => {
  const interpolated = template.replace(
    /\{\{\s*([^{},]+?)\s*(?:,\s*(\w+)\s*(?:,\s*([^{}]+?)\s*)?)?\}\}/g,
    (match, path: string, type: string | undefined, style?: string) => {
      // i18next's unescaped `{{- name}}` is read as `-name`
      const value =
        resolveValuePath(values, path) ??
        resolveValuePath(values, path.replace(/^-\s+/, '-'));
      if (value === undefined) return match;
      return type
        ? formatArgument(value, type, style, locale, formatters)
        : String(value);
    }
  );

  if (interpolation === 'double-brace') return interpolated;

  return interpolated
    .replace(
      /\{\s*([\w.]+)\s*,\s*(\w+)\s*(?:,\s*([^}]+?)\s*)?\}/g,
      (match, path: string, type: string, style: string | undefined) => {
        const value = resolveValuePath(values, path);
        if (value === undefined) return match;
        return formatArgument(value, type, style, locale, formatters);
      }
    )
    .replace(/\{\s*([\w.]+)\s*\}/g, (match, path: string) => {
      const value = resolveValuePath(values, path);
      return value === undefined ? match : String(value);
    });
};

/** Reads the selector value of an enumeration/plural node from the values. */
const getSelectorValue = (
  values: MessageValues,
  variableName: string
): unknown => values[variableName] ?? values.count ?? values.n;

/**
 * Resolves an intlayer message node tree (as produced by the
 * `*ToIntlayerFormatter` converters, or already present in a built
 * dictionary) into its final value using interpolation values and locale.
 *
 * Function nodes (produced by the interpreter plugins for `insertion`,
 * `enumeration` and `plural` content) are invoked with the values.
 */
export const resolveMessageNode = (
  node: unknown,
  values: MessageValues = {},
  locale: LocalesValues = 'en' as LocalesValues,
  formatters?: MessageArgumentFormatters,
  interpolation: MessageInterpolation = 'default'
): unknown => {
  if (node === null || node === undefined) return node;

  if (typeof node === 'string') {
    return interpolateMessage(node, values, locale, formatters, interpolation);
  }

  if (typeof node === 'number' || typeof node === 'boolean') {
    return String(node);
  }

  // Interpreter-transformed nodes (insertion/enumeration/plural plugins)
  // are exposed as callables taking the interpolation values.
  if (typeof node === 'function') {
    try {
      return resolveMessageNode(
        (node as (arg: MessageValues) => unknown)(values),
        values,
        locale,
        formatters,
        interpolation
      );
    } catch {
      return undefined;
    }
  }

  if (Array.isArray(node)) {
    return node
      .map((item) =>
        String(
          resolveMessageNode(item, values, locale, formatters, interpolation) ??
            ''
        )
      )
      .join('');
  }

  const typedNode = node as Record<string, unknown> & { nodeType?: string };

  if (typedNode.nodeType === NodeTypes.INSERTION) {
    return resolveMessageNode(
      typedNode[NodeTypes.INSERTION],
      values,
      locale,
      formatters,
      interpolation
    );
  }

  if (typedNode.nodeType === NodeTypes.HTML) {
    // Tags are kept intact — rich rendering is handled by the caller
    return resolveMessageNode(
      typedNode[NodeTypes.HTML],
      values,
      locale,
      formatters,
      interpolation
    );
  }

  if (typedNode.nodeType === NodeTypes.PLURAL) {
    const pluralState = typedNode[
      NodeTypes.PLURAL
    ] as PluralContentState<unknown>;
    const variableName =
      typeof typedNode.variable === 'string'
        ? typedNode.variable
        : DEFAULT_PLURAL_VARIABLE;
    const count = Number(getSelectorValue(values, variableName) ?? 1);
    const selected = getPlural(
      pluralState as PluralContentState<string>,
      count,
      locale
    );
    return resolveMessageNode(
      selected,
      values,
      locale,
      formatters,
      interpolation
    );
  }

  if (typedNode.nodeType === NodeTypes.ENUMERATION) {
    const enumerationState = typedNode[NodeTypes.ENUMERATION] as Record<
      string,
      unknown
    >;

    const variableName = (ENUMERATION_METADATA_KEYS.map(
      (metadataKey) => enumerationState[metadataKey]
    ).find((name) => typeof name === 'string') ?? 'count') as string;

    const isOrdinal = enumerationState.__intlayer_icu_ordinal === true;

    const options: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(enumerationState)) {
      if (!(ENUMERATION_METADATA_KEYS as readonly string[]).includes(key)) {
        options[key] = value;
      }
    }

    const selector = getSelectorValue(values, variableName);

    let selected: unknown;
    if (isOrdinal && !Number.isNaN(Number(selector))) {
      // ICU `selectordinal` — exact numeric match first, then the CLDR
      // ordinal category, then the fallback
      const ordinalCount = Number(selector);
      const ordinalCategory = getCachedIntl('PluralRules', locale, {
        type: 'ordinal',
      }).select(ordinalCount);
      selected =
        options[String(ordinalCount)] ??
        options[ordinalCategory] ??
        options.fallback ??
        options.other;
    } else if (
      typeof selector === 'number' ||
      !Number.isNaN(Number(selector))
    ) {
      // Exact / range keys first, then a CLDR category kept by the ICU
      // converter (`=1 {…} one {…}`), then the fallback
      const count = Number(selector);
      const matchedKey = findMatchingCondition(options, count);
      selected = matchedKey
        ? options[matchedKey]
        : (options[getCachedIntl('PluralRules', locale).select(count)] ??
          getEnumeration(options, count));
    } else {
      // String selector — ICU `select` converted to an enumeration
      selected = options[String(selector)] ?? options.fallback ?? options.other;
    }

    return resolveMessageNode(
      selected,
      values,
      locale,
      formatters,
      interpolation
    );
  }

  if (typedNode.nodeType === NodeTypes.SELECT) {
    const selectState = typedNode[NodeTypes.SELECT] as Record<string, unknown>;

    // The node records the ICU variable it was imported from; fall back to
    // `value` for nodes authored directly with `select()`.
    const variableName =
      typeof typedNode.variable === 'string' ? typedNode.variable : 'value';

    const selector = getSelectorValue(values, variableName);
    const selected = getSelect(selectState, String(selector ?? ''));

    return resolveMessageNode(
      selected,
      values,
      locale,
      formatters,
      interpolation
    );
  }

  if (typedNode.nodeType === NodeTypes.GENDER) {
    const genderState = typedNode[NodeTypes.GENDER] as Record<string, unknown>;
    const genderValue = String(values.gender ?? '');
    const selected =
      genderState[genderValue] ?? genderState.fallback ?? genderState.other;
    return resolveMessageNode(
      selected,
      values,
      locale,
      formatters,
      interpolation
    );
  }

  return node;
};

/**
 * {@link resolveMessageNode} coerced to a string.
 *
 * This is the whole runtime a compat adapter needs for content that reached
 * the bundle through a built dictionary: the build already converted every
 * dialect construct into intlayer nodes, and the interpreter turned those into
 * callables, so no message parser is involved. Plain strings still get
 * `{{name}}` / `{name}` / `{value, number}` interpolation (only `{{…}}` with
 * `'double-brace'` interpolation).
 */
export const resolveMessageNodeToString = (
  node: unknown,
  values: MessageValues = {},
  locale: LocalesValues = 'en' as LocalesValues,
  formatters?: MessageArgumentFormatters,
  interpolation: MessageInterpolation = 'default'
): string => {
  const resolved = resolveMessageNode(
    node,
    values,
    locale,
    formatters,
    interpolation
  );

  return typeof resolved === 'string' ? resolved : String(resolved ?? '');
};

/** Converts a raw message string of one dialect into an intlayer node tree. */
export type MessageFormatter = (message: string) => unknown;

/**
 * Resolves a raw message — string, or an intlayer node tree — into a final
 * string using interpolation values and locale.
 */
export type MessageResolver = (
  message: unknown,
  values?: MessageValues,
  locale?: LocalesValues,
  formatters?: MessageArgumentFormatters
) => string;

/**
 * Binds {@link resolveMessageNode} to one dialect converter.
 *
 * The compat adapters each speak a single dialect, and referencing the
 * converter directly — rather than picking it from a record keyed by dialect —
 * is what lets a bundler drop the two parsers the adapter never uses.
 *
 * @example
 * ```ts
 * const resolveIcuMessage = createMessageResolver(icuToIntlayerFormatter);
 * resolveIcuMessage('Hello {name}', { name: 'John' }, 'en'); // 'Hello John'
 * ```
 */
export const createMessageResolver =
  (
    formatter: MessageFormatter,
    interpolation: MessageInterpolation = 'default'
  ): MessageResolver =>
  (message, values = {}, locale = 'en' as LocalesValues, formatters) =>
    resolveMessageNodeToString(
      typeof message === 'string' ? formatter(message) : message,
      values,
      locale,
      formatters,
      interpolation
    );

const DIALECT_FORMATTERS: Record<MessageFormatDialect, MessageFormatter> = {
  icu: icuToIntlayerFormatter,
  i18next: i18nextToIntlayerFormatter,
  'vue-i18n': vueI18nToIntlayerFormatter,
};

/** i18next reads only `{{…}}`; the other dialects use single braces too. */
const DIALECT_INTERPOLATION: Record<
  MessageFormatDialect,
  MessageInterpolation
> = {
  icu: 'default',
  i18next: 'double-brace',
  'vue-i18n': 'default',
};

/**
 * Resolves a raw message — string in a library dialect, or an intlayer node
 * tree — into a final string using interpolation values and locale.
 *
 * Selecting the dialect at runtime keeps every converter reachable; a package
 * that only ever needs one should bind it with {@link createMessageResolver}.
 *
 * @example
 * ```ts
 * resolveMessage('Hello {name}', { name: 'John' }, 'en', 'icu');
 * // 'Hello John'
 *
 * resolveMessage(
 *   '{count, plural, one {# item} other {# items}}',
 *   { count: 3 },
 *   'en',
 *   'icu'
 * );
 * // '3 items'
 * ```
 */
export const resolveMessage = (
  message: unknown,
  values: MessageValues = {},
  locale: LocalesValues = 'en' as LocalesValues,
  dialect: MessageFormatDialect = 'icu'
): string =>
  createMessageResolver(
    DIALECT_FORMATTERS[dialect],
    DIALECT_INTERPOLATION[dialect]
  )(message, values, locale);

/** A parsed token of a tagged message: plain text or a tag with children. */
export type TaggedMessageToken =
  | string
  | { tag: string; children: TaggedMessageToken[] };

/**
 * Tokenizes a message containing XML-like tags (`'Visit <link>the docs</link>'`,
 * `'hello <1>{{name}}</1>'`, `'line<br/>break'`) into a token tree.
 *
 * Used by rich-text renderers (`t.rich`, `<Trans components>`,
 * `<i18n-t>` slots) to map tags to framework elements.
 */
export const parseTaggedMessage = (message: string): TaggedMessageToken[] => {
  const tokens: TaggedMessageToken[] = [];
  const tagRegex = /<([\w-]+)\s*\/>|<([\w-]+)[^>]*>([\s\S]*?)<\/\2>/g;
  let lastIndex = 0;
  let match = tagRegex.exec(message);

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push(message.slice(lastIndex, match.index));
    }

    const [, selfClosingTag, tag, inner] = match;

    if (selfClosingTag) {
      tokens.push({ tag: selfClosingTag, children: [] });
    } else if (tag) {
      tokens.push({ tag, children: parseTaggedMessage(inner ?? '') });
    }

    lastIndex = match.index + match[0].length;
    match = tagRegex.exec(message);
  }

  if (lastIndex < message.length) {
    tokens.push(message.slice(lastIndex));
  }

  return tokens;
};
