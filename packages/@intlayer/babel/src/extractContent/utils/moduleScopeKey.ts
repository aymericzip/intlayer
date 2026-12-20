/**
 * Suffix of the dictionary that holds the strings a component file reads at
 * module scope (top-level constants, plain helper functions).
 *
 * Those strings are read through `getIntlayer`, which is compiled to a static
 * import of the dictionary with every locale, while components read theirs
 * through `useIntlayer`, which loads a single locale on demand. Giving the
 * module scope its own dictionary keeps the components' dictionary dynamic.
 */
export const MODULE_SCOPE_KEY_SUFFIX = '-module';

/** Matches the module-scope suffix, with the index a deduplicated key gets. */
const MODULE_SCOPE_KEY_PATTERN = new RegExp(`${MODULE_SCOPE_KEY_SUFFIX}\\d*$`);

/** Key of the module-scope dictionary paired with `baseKey`. */
export const getModuleScopeDictionaryKey = (baseKey: string): string =>
  `${baseKey}${MODULE_SCOPE_KEY_SUFFIX}`;

/**
 * Whether `key` names a module-scope dictionary (`<key>-module`, or
 * `<key>-module<n>` once deduplicated).
 */
export const isModuleScopeDictionaryKey = (key: string): boolean =>
  MODULE_SCOPE_KEY_PATTERN.test(key);
