/**
 * Extracts intlayer dictionary field usage from a Svelte SFC for a set of
 * plain variable bindings (i.e. `const content = useIntlayer('key')`).
 *
 * Svelte's `useIntlayer` returns a Svelte store.  Inside both the `<script>`
 * block and the `<template>`, stores are consumed via the auto-subscription
 * prefix `$` — so `const bm = useIntlayer('benchmark')` is accessed as
 * `$bm.fieldName`.
 *
 * Because Svelte's `$store` syntax is preprocessed before standard JS tools
 * see the file, static Babel-scope analysis cannot link `$bm` back to `bm`.
 * This module fills that gap by running a targeted regex over the raw source.
 */

/** Escapes special regex characters in a string used as a regex literal. */
const escapeRegExp = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Blocks holding no markup: Babel follows the reads of the scripts. */
const SCRIPT_OR_STYLE_REGEX = /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/g;

/** Quoted strings holding no interpolation, whose text is no variable read. */
const STRING_LITERAL_REGEX = /(['"])(?:(?!\1|\$\{)[^\\\n]|\\.)*\1/g;

/** Lists the `{…}` expressions of the markup, nested braces included. */
const getMarkupExpressions = (code: string): string[] => {
  const markup = code.replace(SCRIPT_OR_STYLE_REGEX, '');
  const expressions: string[] = [];
  let depth = 0;
  let startIndex = 0;

  for (let index = 0; index < markup.length; index++) {
    if (markup[index] === '{') {
      if (depth === 0) startIndex = index + 1;
      depth++;
    } else if (markup[index] === '}' && depth > 0) {
      depth--;
      if (depth === 0) expressions.push(markup.slice(startIndex, index));
    }
  }

  // A brace in a string left the last expression open
  if (depth > 0) expressions.push(markup.slice(startIndex));

  return expressions.map((expression) =>
    expression.replace(STRING_LITERAL_REGEX, '')
  );
};

/** Input descriptor for a single plain variable binding. */
export type PlainVariableInfo = {
  /** The local variable name in the script (`bm` in `const bm = useIntlayer(…)`). */
  variableName: string;
  /** The intlayer dictionary key passed to `useIntlayer`. */
  dictionaryKey: string;
};

/**
 * Reads the field names of a destructuring pattern such as
 * `{ title, nested: alias, ...rest }`. Returns `undefined` when the pattern
 * keeps the whole object (rest element) or holds a computed key.
 */
const readDestructuredFields = (pattern: string): string[] | undefined => {
  const fieldNames: string[] = [];

  for (const property of pattern.split(',')) {
    const trimmedProperty = property.trim();

    if (trimmedProperty === '') continue;
    if (trimmedProperty.startsWith('...')) return undefined;

    const fieldName = trimmedProperty.match(/^(\w+)\s*(?:[:=]|$)/)?.[1];

    if (!fieldName) return undefined;

    fieldNames.push(fieldName);
  }

  return fieldNames;
};

/**
 * Analyzes a Svelte SFC source string and returns the top-level content field
 * names that are statically accessed for each plain intlayer variable binding.
 *
 * Recognizes, throughout the file (`<script>` and markup):
 * - the store access `$varName.fieldName`
 * - the destructuring `const { a, b } = $derived($varName)` or `= $varName`
 * - the tests `{#if $varName}` and `!$varName`, which read no field
 *
 * Any other use of `$varName` (passed whole, indexed with `[key]`, spread…),
 * or the store itself in the markup (`<Card {varName} />`), makes the fields
 * unknowable, so the key is left out of the map.
 *
 * @param code           - Full `.svelte` file source.
 * @param plainVariables - List of plain variable bindings to analyse.
 * @returns Map from dictionary key to the set of accessed top-level field names.
 *          If no fields can be determined for a given key it is omitted from the
 *          map so the caller can fall back to `'all'`.
 */
export const extractSvelteIntlayerFieldUsage = (
  code: string,
  plainVariables: PlainVariableInfo[]
): Map<string, Set<string>> => {
  const result = new Map<string, Set<string>>();

  if (plainVariables.length === 0) return result;

  const markupExpressions = getMarkupExpressions(code);
  const untrackedDictionaryKeys = new Set<string>();

  for (const { variableName, dictionaryKey } of plainVariables) {
    const fields = new Set<string>();
    const escapedName = escapeRegExp(variableName);
    let hasUnknownUsage = false;

    // Destructuring: `{ a, b } = $derived($varName)` or `{ a, b } = $varName`
    const destructuringPattern = new RegExp(
      `\\{([^{}]*)\\}\\s*=\\s*(?:\\$derived\\(\\s*)?\\$${escapedName}(?![\\w$])(\\s*\\))?`,
      'g'
    );
    let analyzedCode = code;

    for (const match of code.matchAll(destructuringPattern)) {
      const destructuredFields = readDestructuredFields(match[1] ?? '');

      if (!destructuredFields) {
        hasUnknownUsage = true;
        break;
      }

      for (const fieldName of destructuredFields) fields.add(fieldName);

      // Analyzed: hide it from the bare usage check below
      analyzedCode = analyzedCode.replace(match[0], '');
    }

    // Svelte store auto-subscription: $varName.fieldName
    // The `$` must not follow an identifier character, to avoid matching
    // `$$bm.field` or `_$bm.field`.
    const storeAccessPattern = new RegExp(
      `(?<![\\w$])\\$${escapedName}\\s*\\.\\s*(\\w+)`,
      'g'
    );

    for (const match of analyzedCode.matchAll(storeAccessPattern)) {
      fields.add(match[1]!);
    }

    // Tested only, no key name escapes: `{#if $varName}`,
    // `{:else if $varName}`, `!$varName`
    const testOnlyUsagePattern = new RegExp(
      `\\{\\s*(?:#if|:else\\s+if)\\s+\\$${escapedName}\\s*\\}|!\\s*\\$${escapedName}(?![\\w$])(?!\\s*(?:\\?\\.|\\.|\\[))`,
      'g'
    );
    analyzedCode = analyzedCode.replace(testOnlyUsagePattern, '');

    // Any other `$varName` reads the store whole
    const bareUsagePattern = new RegExp(
      `(?<![\\w$])\\$${escapedName}(?![\\w$])(?!\\s*\\.\\s*\\w)`
    );

    if (bareUsagePattern.test(analyzedCode)) hasUnknownUsage = true;

    // The store itself, whose subscriber can read any field:
    // `<Card {varName} />`, `{get(varName).title}`
    const storeMentionPattern = new RegExp(
      `(?<![\\w$-]|(?<!\\.\\.)\\.)${escapedName}(?![\\w$-])(?!\\s*:)`
    );

    if (
      markupExpressions.some((expression) =>
        storeMentionPattern.test(expression)
      )
    ) {
      hasUnknownUsage = true;
    }

    if (hasUnknownUsage || fields.size === 0) {
      untrackedDictionaryKeys.add(dictionaryKey);
      continue;
    }

    result.set(
      dictionaryKey,
      new Set([...(result.get(dictionaryKey) ?? []), ...fields])
    );
  }

  for (const dictionaryKey of untrackedDictionaryKeys) {
    result.delete(dictionaryKey);
  }

  return result;
};
