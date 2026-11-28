import { getIntlayer } from '@intlayer/core/interpreter';
import {
  type MessageValues,
  navigatePath,
  resolveMessageNodeToString,
} from '@intlayer/core/messageFormat';
import { getDictionaries } from '@intlayer/dictionaries-entry';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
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
 * Builds the ordered list of key candidates following i18next's resolution
 * order: context + plural → context → plural → exact key.
 */
const buildKeyCandidates = (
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
      : new Intl.PluralRules(locale, {
          type: ordinal ? 'ordinal' : 'cardinal',
        }).select(count);

  if (context) {
    if (pluralCategory) {
      if (ordinal) {
        candidates.push(`${path}_${context}_ordinal_${pluralCategory}`);
      }
      candidates.push(`${path}_${context}_${pluralCategory}`);
      if (count !== 1) candidates.push(`${path}_${context}_plural`);
    }
    candidates.push(`${path}_${context}`);
  }

  if (pluralCategory) {
    if (ordinal) candidates.push(`${path}_ordinal_${pluralCategory}`);
    candidates.push(`${path}_${pluralCategory}`);
    // Legacy i18next v3 JSON suffix
    if (count !== 1) candidates.push(`${path}_plural`);
  }

  candidates.push(path);

  return candidates;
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

  const rawValues: MessageValues = {};
  const replace = (options as { replace?: MessageValues }).replace;
  if (replace) {
    // `count` and `context` are always interpolatable, even with `replace`
    Object.assign(rawValues, replace);

    if (options.count !== undefined) rawValues.count ??= options.count;
    if (options.context !== undefined) rawValues.context ??= options.context;
  } else {
    for (const [optionKey, optionValue] of Object.entries(options)) {
      if (!CONTROL_OPTION_KEYS.has(optionKey)) {
        rawValues[optionKey] = optionValue;
      }
    }
  }

  const shouldEscape = options.interpolation?.escapeValue ?? escapeValue;

  const values: MessageValues = {};
  for (const [valueName, value] of Object.entries(rawValues)) {
    values[valueName] = shouldEscape ? escapeInterpolationValue(value) : value;
    values[`${UNESCAPED_VALUE_PREFIX}${valueName}`] = value;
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
   * Namespaces tried, in order, after the requested ones (i18next
   * `fallbackNS`). Like i18next, they also apply to `ns:` prefixes and the
   * `ns` option.
   */
  fallbackNamespaces?: readonly string[];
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
  fallbackNamespaces = [],
  escapeValue = false,
  depth = 0,
  dictionaryContent,
}: ResolveTranslationParams): unknown => {
  const defaultNamespaces = toNamespaceList(namespace);
  const primaryNamespace = defaultNamespaces[0];

  // Namespace resolution: `ns:` prefix > `ns` option > default namespaces.
  // The fallback namespaces are appended in every case, as i18next does.
  let requestedNamespaces = defaultNamespaces;
  let path = key;

  if (nsSeparator !== false && key.includes(nsSeparator)) {
    const separatorIndex = key.indexOf(nsSeparator);
    requestedNamespaces = [key.slice(0, separatorIndex)];
    path = key.slice(separatorIndex + nsSeparator.length);
  } else if (options?.ns) {
    requestedNamespaces = toNamespaceList(options.ns);
  }

  const count = typeof options?.count === 'number' ? options.count : undefined;
  const context =
    options?.context !== undefined ? String(options.context) : undefined;
  const ordinal = options?.ordinal === true;

  const resolvedLocale = ((options?.lng as string) ?? locale) as LocalesValues;

  const keyCandidates = buildKeyCandidates(
    path,
    resolvedLocale as string,
    count,
    context,
    ordinal
  );

  /** Dictionary searched for one namespace, `undefined` when unregistered. */
  const getNamespaceDictionary = (candidateNamespace: string): unknown => {
    if (
      dictionaryContent !== undefined &&
      candidateNamespace === primaryNamespace &&
      options?.lng === undefined
    ) {
      return dictionaryContent;
    }

    const dictionary = getDictionaryOrUndefined(
      candidateNamespace as DictionaryKeys,
      resolvedLocale
    );

    // i18next's default namespace is `translation`, but a single-file JSON
    // source (no `{{key}}` segment) is loaded as the root `index` dictionary.
    // When a *default* namespace is not itself a registered dictionary, fall
    // back to `index` so `t('login.heroSubtitle')` resolves against the
    // whole-file dictionary. Other namespaces (`ns:` prefix, `ns` option,
    // fallback namespaces) never do, so a genuinely missing one is skipped.
    if (
      dictionary === undefined &&
      defaultNamespaces.includes(candidateNamespace) &&
      candidateNamespace !== ROOT_DICTIONARY_KEY
    ) {
      return getDictionaryOrUndefined(
        ROOT_DICTIONARY_KEY as DictionaryKeys,
        resolvedLocale
      );
    }

    return dictionary;
  };

  /** First key candidate found, searching the namespaces in order. */
  const findValue = ():
    | { resolvedValue: unknown; resolvedNamespace: string }
    | undefined => {
    for (const candidateNamespace of new Set([
      ...requestedNamespaces,
      ...fallbackNamespaces,
    ])) {
      const dictionary = getNamespaceDictionary(candidateNamespace);
      if (dictionary === undefined) continue;

      for (const candidateKey of keyCandidates) {
        const value = navigatePath(dictionary, candidateKey, keySeparator);
        if (value !== null && value !== undefined) {
          return {
            resolvedValue: value,
            resolvedNamespace: candidateNamespace,
          };
        }
      }
    }

    return undefined;
  };

  const match = findValue();
  if (!match) return undefined;

  const { resolvedValue, resolvedNamespace } = match;

  // `returnObjects: true` — return the raw subtree
  if (
    options?.returnObjects &&
    typeof resolvedValue === 'object' &&
    resolvedValue !== null
  ) {
    return resolvedValue;
  }

  const values = getInterpolationValues(options, escapeValue);

  // Dictionary content was converted to intlayer nodes at build time, so no
  // i18next parser is needed here — which keeps it out of the app bundle.
  let resolved = resolveMessageNodeToString(
    resolvedValue,
    values,
    resolvedLocale
  );

  // `$t(key)` nesting
  if (depth < MAX_NESTING_DEPTH && resolved.includes('$t(')) {
    resolved = resolved.replace(
      /\$t\(\s*([^),]+?)\s*(?:,[^)]*)?\)/g,
      (match, nestedKey: string) => {
        const nestedValue = resolveTranslation({
          locale,
          namespace: resolvedNamespace,
          key: nestedKey.trim(),
          options,
          keySeparator,
          nsSeparator,
          fallbackNamespaces,
          escapeValue,
          depth: depth + 1,
          dictionaryContent:
            resolvedNamespace === primaryNamespace
              ? dictionaryContent
              : undefined,
        });
        return typeof nestedValue === 'string' ? nestedValue : match;
      }
    );
  }

  return resolved;
};
