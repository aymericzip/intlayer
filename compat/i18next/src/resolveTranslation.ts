import { getCachedIntl } from '@intlayer/core/formatters';
import { getIntlayer } from '@intlayer/core/interpreter';
import {
  type MessageValues,
  navigatePath,
  resolveMessageNodeToString,
} from '@intlayer/core/messageFormat';
import { getDictionaries } from '@intlayer/entry';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { isContentNode } from '@intlayer/types/nodeType';
import type { TOptions } from 'i18next';

/**
 * Shared i18next-dialect translation resolution.
 *
 * Implements the i18next lookup pipeline on top of intlayer dictionaries:
 * namespace prefix (`ns:key`), `ns` option override, fallback namespaces
 * (`fallbackNS`), plural suffixes (`key_one`, `key_other`, …) via
 * `Intl.PluralRules`, context suffixes (`key_male`), `$t()` nesting,
 * `defaultValue` and `{{var}}` interpolation with optional value escaping.
 *
 * Used by `@intlayer/i18next` (instance `t`) and `@intlayer/react-i18next`
 * (`useTranslation`, `<Trans>`).
 */

/** Option keys that are control flags, never interpolation values. */
const CONTROL_OPTION_KEYS = new Set([
  'defaultValue',
  'ns',
  'lng',
  'lngs',
  'fallbackLng',
  'returnObjects',
  'returnDetails',
  'keySeparator',
  'nsSeparator',
  'ordinal',
  'postProcess',
  'postProcessPassResolved',
  'interpolation',
  'replace',
  'joinArrays',
  'nsMode',
  'keyPrefix',
]);

/** Maximum `$t()` nesting recursion depth. */
const MAX_NESTING_DEPTH = 5;

/** Characters i18next replaces in interpolated values when `escapeValue` is on. */
const HTML_ESCAPE_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Prefix of i18next's unescaped placeholder. The build normalizes
 * `{{- name}}` to `{{-name}}`, so every value is also exposed, never escaped,
 * under `-name`.
 */
const UNESCAPED_VALUE_PREFIX = '-';

/**
 * Escapes a value the way i18next's `escapeValue` does — strings, including
 * those nested in arrays and plain objects (`{{user.name}}`).
 */
const escapeInterpolationValue = (value: unknown): unknown => {
  if (typeof value === 'string') {
    return value.replace(
      /[&<>"']/g,
      (character) => HTML_ESCAPE_ENTITIES[character] ?? character
    );
  }

  if (Array.isArray(value)) return value.map(escapeInterpolationValue);

  if (
    value !== null &&
    typeof value === 'object' &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        escapeInterpolationValue(entryValue),
      ])
    );
  }

  return value;
};

/**
 * Normalizes an i18next namespace option (`ns`, `defaultNS`, `fallbackNS`),
 * which can be a string, an array or `false`, into a list.
 */
export const toNamespaceList = (namespaces: unknown): string[] => {
  if (!namespaces) return [];

  return (Array.isArray(namespaces) ? namespaces : [namespaces]) as string[];
};

/** An i18next namespace option as written: a string, a list or `false`. */
export type NamespaceOption = string | readonly string[] | false | undefined;

/** Number of namespaces in a namespace option, without copying it. */
const getNamespaceCount = (namespaces: NamespaceOption): number => {
  if (!namespaces) return 0;

  return typeof namespaces === 'string' ? 1 : namespaces.length;
};

/** Namespace at `index` of a non-empty namespace option. */
const getNamespaceAt = (
  namespaces: string | readonly string[],
  index: number
): string =>
  typeof namespaces === 'string' ? namespaces : (namespaces[index] as string);

/** Whether a namespace option lists `namespace`. */
const hasNamespace = (
  namespaces: NamespaceOption,
  namespace: string
): boolean => {
  if (!namespaces) return false;

  return typeof namespaces === 'string'
    ? namespaces === namespace
    : namespaces.includes(namespace);
};

/**
 * Canonical key of the single dictionary produced when a JSON source pattern
 * has no `{{key}}` segment (one file holds the whole namespace, e.g.
 * `./src/i18n/{{locale}}.json`). Used as the fallback namespace so i18next's
 * default `translation` namespace resolves against the whole-file dictionary.
 */
const ROOT_DICTIONARY_KEY = 'index';

/**
 * Reads a dictionary from the runtime registry, returning `undefined` when the
 * namespace is not a registered dictionary.
 *
 * `getIntlayer` never throws for a missing key — in development it returns a
 * path-stringifying fallback proxy — so a plain `getIntlayer` call cannot tell
 * "missing namespace" apart from "resolved content". The registry membership
 * check makes the distinction explicit before resolving.
 */
const getDictionaryOrUndefined = (
  namespace: DictionaryKeys,
  locale: LocalesValues
): unknown => {
  if (!(namespace in getDictionaries())) return undefined;

  return getIntlayer(namespace, locale);
};

/**
 * Dictionary searched for one namespace, `undefined` when unregistered.
 *
 * `primaryDictionaryContent` is the pre-resolved content of the first default
 * namespace, when the call may use it.
 */
const getNamespaceDictionary = (
  candidateNamespace: string,
  defaultNamespaces: string | readonly string[],
  locale: LocalesValues,
  primaryDictionaryContent: unknown
): unknown => {
  if (
    primaryDictionaryContent !== undefined &&
    candidateNamespace === getNamespaceAt(defaultNamespaces, 0)
  ) {
    return primaryDictionaryContent;
  }

  const dictionary = getDictionaryOrUndefined(
    candidateNamespace as DictionaryKeys,
    locale
  );

  // i18next's default namespace is `translation`, but a single-file JSON
  // source (no `{{key}}` segment) is loaded as the root `index` dictionary.
  // When a *default* namespace is not itself a registered dictionary, fall
  // back to `index` so `t('login.heroSubtitle')` resolves against the
  // whole-file dictionary. Other namespaces (`ns:` prefix, `ns` option,
  // fallback namespaces) never do, so a genuinely missing one is skipped.
  if (
    dictionary === undefined &&
    candidateNamespace !== ROOT_DICTIONARY_KEY &&
    hasNamespace(defaultNamespaces, candidateNamespace)
  ) {
    return getDictionaryOrUndefined(
      ROOT_DICTIONARY_KEY as DictionaryKeys,
      locale
    );
  }

  return dictionary;
};

/** Value of the first key candidate found in `dictionary`. */
const findKeyCandidate = (
  dictionary: unknown,
  keyCandidates: readonly string[],
  keySeparator: string | false
): unknown => {
  for (const candidateKey of keyCandidates) {
    const value = navigatePath(dictionary, candidateKey, keySeparator);
    if (value !== null && value !== undefined) return value;
  }

  return undefined;
};

/**
 * Builds the ordered list of key candidates following i18next's resolution
 * order: context + plural → context → plural → exact key → `other` form, which
 * serves the plural categories a language file leaves out.
 */
export const buildKeyCandidates = (
  path: string,
  locale: string,
  count: number | undefined,
  context: string | undefined,
  ordinal: boolean
): string[] => {
  const candidates: string[] = [];

  const pluralCategory =
    count === undefined
      ? undefined
      : getCachedIntl('PluralRules', locale, {
          type: ordinal ? 'ordinal' : 'cardinal',
        }).select(count);
  // i18next reads `key_zero` for a count of 0 in every language, before the
  // CLDR category (`other` in English, `one` in French)
  const isZeroCount = count === 0 && !ordinal;

  if (context) {
    if (pluralCategory) {
      if (ordinal) {
        candidates.push(`${path}_${context}_ordinal_${pluralCategory}`);
      }
      if (isZeroCount) candidates.push(`${path}_${context}_zero`);
      candidates.push(`${path}_${context}_${pluralCategory}`);
      if (count !== 1) candidates.push(`${path}_${context}_plural`);
    }
    candidates.push(`${path}_${context}`);
  }

  if (pluralCategory) {
    if (ordinal) candidates.push(`${path}_ordinal_${pluralCategory}`);
    if (isZeroCount) candidates.push(`${path}_zero`);
    candidates.push(`${path}_${pluralCategory}`);
    // Legacy i18next v3 JSON suffix
    if (count !== 1) candidates.push(`${path}_plural`);
  }

  candidates.push(path);

  if (pluralCategory && pluralCategory !== 'other') {
    const otherSuffix = ordinal ? '_ordinal_other' : '_other';

    candidates.push(path + otherSuffix);
    if (context) candidates.push(`${path}_${context}${otherSuffix}`);
  }

  return candidates;
};

/**
 * Whether a value is a list or a group of messages, which `t()` returns only
 * with `returnObjects`: not a content node, nor a framework node standing for
 * a string.
 */
const isMessageGroup = (value: unknown): value is object =>
  Array.isArray(value) ||
  (typeof value === 'object' &&
    value !== null &&
    !isContentNode(value) &&
    !('$$typeof' in value) &&
    typeof value.valueOf() === 'object');

/** Resolves every message of a list or group, as `returnObjects` does. */
const resolveMessageGroup = (
  value: unknown,
  resolveMessage: (message: unknown) => string
): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => resolveMessageGroup(item, resolveMessage));
  }

  if (isMessageGroup(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([name, item]) => [
        name,
        resolveMessageGroup(item, resolveMessage),
      ])
    );
  }

  return typeof value === 'number' ||
    typeof value === 'boolean' ||
    value === null
    ? value
    : resolveMessage(value);
};

/** Start of an i18next `$t(key)` nesting. */
const NESTING_PREFIX = '$t(';

/** `$t(key)`, or `$t(key, {"count": 1})` with options as JSON. */
const NESTING_PATTERN = /\$t\(\s*([^),]+?)\s*(?:,\s*(\{[^}]*\})?[^)]*)?\)/g;

/** Stands for the `$` of a `$t(` held by an interpolated value. */
const SHIELDED_NESTING_PREFIX = '\uE002t(';

/**
 * Hides the `$t(` held by interpolated values: only the message nests keys,
 * never a value.
 */
const shieldNesting = (values: MessageValues): MessageValues =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === 'string'
        ? value.replaceAll(NESTING_PREFIX, SHIELDED_NESTING_PREFIX)
        : value,
    ])
  );

/** Options written in `$t(key, {"count": 1})`; none when they are not JSON. */
const parseNestingOptions = (source: string | undefined): TOptions => {
  if (!source) return {};

  try {
    return JSON.parse(
      source.includes('"') ? source : source.replaceAll("'", '"')
    ) as TOptions;
  } catch {
    return {};
  }
};

/** Whether an interpolation value is absent (`null` or `undefined`). */
const isMissingValue = (value: unknown): boolean =>
  value === undefined || value === null;

/**
 * Sets one interpolation value, escaped when asked, and its raw `-name` alias
 * read by `{{- name}}` placeholders.
 */
const setInterpolationValue = (
  values: MessageValues,
  valueName: string,
  value: unknown,
  shouldEscape: boolean
): void => {
  values[valueName] = shouldEscape ? escapeInterpolationValue(value) : value;
  values[`${UNESCAPED_VALUE_PREFIX}${valueName}`] = value;
};

/**
 * Extracts interpolation values from i18next `t()` options.
 *
 * With `escapeValue` (overridden per call by `interpolation.escapeValue`),
 * values are HTML-escaped like i18next does; each value stays reachable
 * unescaped as `-name` for `{{- name}}` placeholders.
 */
export const getInterpolationValues = (
  options?: TOptions,
  escapeValue = false
): MessageValues => {
  if (!options || typeof options !== 'object') return {};

  const shouldEscape = options.interpolation?.escapeValue ?? escapeValue;
  const values: MessageValues = {};
  const replace = (options as { replace?: MessageValues }).replace;

  if (replace) {
    for (const valueName of Object.keys(replace)) {
      setInterpolationValue(
        values,
        valueName,
        replace[valueName],
        shouldEscape
      );
    }

    // `count` and `context` are always interpolatable, even with `replace`
    if (options.count !== undefined && isMissingValue(values.count)) {
      setInterpolationValue(values, 'count', options.count, shouldEscape);
    }
    if (options.context !== undefined && isMissingValue(values.context)) {
      setInterpolationValue(values, 'context', options.context, shouldEscape);
    }
    return values;
  }

  for (const optionKey of Object.keys(options)) {
    if (!CONTROL_OPTION_KEYS.has(optionKey)) {
      setInterpolationValue(
        values,
        optionKey,
        (options as Record<string, unknown>)[optionKey],
        shouldEscape
      );
    }
  }
  return values;
};

export type ResolveTranslationParams = {
  /** Locale to resolve against. */
  locale: LocalesValues;
  /**
   * Default namespace (dictionary key) when the key has no `ns:` prefix. A
   * list (i18next `defaultNS` array) is tried in order.
   */
  namespace: string | readonly string[];
  /**
   * Namespaces tried, in order, after the requested ones: i18next's
   * `fallbackNS` as written (a string, a list or `false`). Like i18next, they
   * also apply to `ns:` prefixes and the `ns` option.
   */
  fallbackNamespaces?: NamespaceOption;
  /**
   * HTML-escapes interpolated values (i18next `interpolation.escapeValue`).
   * Defaults to `false`; a per-call `interpolation.escapeValue` wins.
   */
  escapeValue?: boolean;
  /** The translation key, possibly `ns:path.to.key`. */
  key: string;
  /** i18next `t()` options (interpolation values, count, context, …). */
  options?: TOptions;
  /** Custom key separator (`init({ keySeparator })`). */
  keySeparator?: string | false;
  /** Custom namespace separator (`init({ nsSeparator })`). */
  nsSeparator?: string | false;
  /** Internal `$t()` nesting recursion depth. */
  depth?: number;
  /**
   * Pre-resolved content of the (first) `namespace` dictionary for `locale`.
   *
   * Supplied by the build-optimized `useDictionary` / `getDictionary`
   * variants, where the dictionary is imported at build time instead of read
   * from the runtime registry. Only used when the call resolves to the
   * default `namespace` without a locale override — cross-namespace
   * (`other:key`, `{ ns }`, fallback namespaces) and `{ lng }` lookups still
   * go through `getIntlayer`.
   */
  dictionaryContent?: unknown;
};

/** i18next options deciding how a key without message is displayed. */
export type MissingKeyOptions = {
  nsSeparator?: string | false | null;
  appendNamespaceToMissingKey?: boolean;
};

/** Characters telling a sentence used as a key from the path of a message. */
const NATURAL_LANGUAGE_EXPRESSION = /[ ,?!;]/;

/**
 * What i18next displays for a key without message: the key, without the
 * namespace it starts with. A sentence used as a key is kept whole.
 *
 * @example
 * getMissingKey('cart:total'); // 'total'
 * getMissingKey('Note: read this'); // 'Note: read this'
 */
export const getMissingKey = (
  key: string,
  { nsSeparator, appendNamespaceToMissingKey }: MissingKeyOptions = {}
): string => {
  const separator = nsSeparator ?? ':';

  if (
    !separator ||
    appendNamespaceToMissingKey ||
    !key.includes(separator) ||
    NATURAL_LANGUAGE_EXPRESSION.test(key.split('.', 1)[0] as string)
  ) {
    return key;
  }

  return key.slice(key.indexOf(separator) + separator.length);
};

/**
 * Resolves a single translation key the i18next way against intlayer
 * dictionaries.
 *
 * Returns the resolved value: a string in the common case, or an
 * object/array when `returnObjects: true`. Returns `undefined` when the key
 * cannot be resolved (caller decides between `defaultValue`, fallback keys
 * and key echo).
 */
export const resolveTranslation = ({
  locale,
  namespace,
  key,
  options,
  keySeparator = '.',
  nsSeparator = ':',
  fallbackNamespaces,
  escapeValue = false,
  depth = 0,
  dictionaryContent,
}: ResolveTranslationParams): unknown => {
  // Namespace resolution: `ns:` prefix > `ns` option > default namespaces.
  // The fallback namespaces are searched after them in every case, as
  // i18next does. Options are read as written, so no list is copied.
  let requestedNamespaces: string | readonly string[] = namespace;
  let path = key;

  if (nsSeparator !== false && key.includes(nsSeparator)) {
    const separatorIndex = key.indexOf(nsSeparator);
    requestedNamespaces = key.slice(0, separatorIndex);
    path = key.slice(separatorIndex + nsSeparator.length);
  } else if (options?.ns) {
    requestedNamespaces = options.ns as string | readonly string[];
  }

  const count = typeof options?.count === 'number' ? options.count : undefined;
  const context =
    options?.context !== undefined ? String(options.context) : undefined;
  const ordinal = options?.ordinal === true;

  const resolvedLocale = ((options?.lng as string) ?? locale) as LocalesValues;
  const primaryDictionaryContent =
    options?.lng === undefined ? dictionaryContent : undefined;

  const requestedNamespaceCount = getNamespaceCount(requestedNamespaces);
  const namespaceCount =
    requestedNamespaceCount + getNamespaceCount(fallbackNamespaces);

  let keyCandidates: string[] | undefined;
  let resolvedValue: unknown;
  let resolvedNamespace: string | undefined;

  for (
    let namespaceIndex = 0;
    namespaceIndex < namespaceCount && resolvedNamespace === undefined;
    namespaceIndex++
  ) {
    const isFallbackNamespace = namespaceIndex >= requestedNamespaceCount;
    const candidateNamespace = isFallbackNamespace
      ? getNamespaceAt(
          fallbackNamespaces as string | readonly string[],
          namespaceIndex - requestedNamespaceCount
        )
      : getNamespaceAt(requestedNamespaces, namespaceIndex);

    // A fallback namespace that was already requested has been searched
    if (
      isFallbackNamespace &&
      hasNamespace(requestedNamespaces, candidateNamespace)
    ) {
      continue;
    }

    const dictionary = getNamespaceDictionary(
      candidateNamespace,
      namespace,
      resolvedLocale,
      primaryDictionaryContent
    );
    if (dictionary === undefined) continue;

    keyCandidates ??= buildKeyCandidates(
      path,
      resolvedLocale as string,
      count,
      context,
      ordinal
    );

    const value = findKeyCandidate(dictionary, keyCandidates, keySeparator);
    if (value !== undefined) {
      resolvedValue = value;
      resolvedNamespace = candidateNamespace;
    }
  }

  if (resolvedNamespace === undefined) return undefined;

  const values = getInterpolationValues(options, escapeValue);

  // Dictionary content was converted to intlayer nodes at build time, so no
  // i18next parser is needed here — which keeps it out of the app bundle.
  const interpolate = (
    message: unknown,
    messageValues: MessageValues = values
  ): string =>
    resolveMessageNodeToString(
      message,
      messageValues,
      resolvedLocale,
      undefined,
      'double-brace'
    );

  const resolveMessage = (message: unknown): string => {
    const resolved = interpolate(message);

    if (depth >= MAX_NESTING_DEPTH || !resolved.includes(NESTING_PREFIX)) {
      return resolved;
    }

    const { defaultValue: _defaultValue, ...inheritedOptions } = (options ??
      {}) as TOptions;

    return interpolate(message, shieldNesting(values))
      .replace(
        NESTING_PATTERN,
        (match, nestedKey: string, nestedOptions?: string) => {
          const nestedValue = resolveTranslation({
            locale,
            namespace: resolvedNamespace,
            key: nestedKey,
            options: {
              ...inheritedOptions,
              ...parseNestingOptions(nestedOptions),
            },
            keySeparator,
            nsSeparator,
            fallbackNamespaces,
            escapeValue,
            depth: depth + 1,
            dictionaryContent:
              resolvedNamespace === getNamespaceAt(namespace, 0)
                ? dictionaryContent
                : undefined,
          });
          return typeof nestedValue === 'string' ? nestedValue : match;
        }
      )
      .replaceAll(SHIELDED_NESTING_PREFIX, NESTING_PREFIX);
  };

  if (!isMessageGroup(resolvedValue)) return resolveMessage(resolvedValue);

  if (options?.returnObjects) {
    return resolveMessageGroup(resolvedValue, resolveMessage);
  }

  // Like i18next, a list or a group is no translation unless it is asked for
  return Array.isArray(resolvedValue) && typeof options?.joinArrays === 'string'
    ? resolvedValue.map(resolveMessage).join(options.joinArrays)
    : undefined;
};
