import { escapeRegExp } from '@intlayer/config/utils';

/** A content binding whose reads Babel's scope analysis cannot follow. */
type ContentBinding = { variableName: string; dictionaryKey: string };

/**
 * Lists the fields the bindings of a file read, by dictionary key. A key left
 * out was read in a way the extractor cannot follow: it keeps every field.
 */
type FieldUsageExtractor = (
  code: string,
  bindings: ContentBinding[]
) => Map<string, Set<string>>;

/** The frontmatter fence of an Astro file, analysed by Babel on its own. */
const ASTRO_FRONTMATTER_PATTERN = /^---\r?\n[\s\S]*?\r?\n---/;

/**
 * Reads the `variableName.fieldName` accesses of an Astro template, where the
 * frontmatter variables are out of sight of Babel's scope analysis.
 */
export const extractAstroFieldUsage: FieldUsageExtractor = (code, bindings) => {
  const template = code.replace(ASTRO_FRONTMATTER_PATTERN, '');
  const fieldsByDictionaryKey = new Map<string, Set<string>>();
  const untrackedDictionaryKeys = new Set<string>();

  for (const { variableName, dictionaryKey } of bindings) {
    const fieldPattern = new RegExp(
      `\\b${escapeRegExp(variableName)}\\.([a-zA-Z_$][a-zA-Z0-9_$]*)`,
      'g'
    );
    const fields = fieldsByDictionaryKey.get(dictionaryKey) ?? new Set();
    const accesses = [...template.matchAll(fieldPattern)];

    if (accesses.length === 0) untrackedDictionaryKeys.add(dictionaryKey);
    for (const access of accesses) fields.add(access[1]!);

    fieldsByDictionaryKey.set(dictionaryKey, fields);
  }

  for (const dictionaryKey of untrackedDictionaryKeys) {
    fieldsByDictionaryKey.delete(dictionaryKey);
  }

  return fieldsByDictionaryKey;
};

/**
 * Field-usage extractor of each single-file component format, by extension:
 *
 * - Vue: `.value` ref-accessor indirection
 * - Svelte: `$` reactive store prefix
 * - Astro: frontmatter variables referenced in the HTML template
 *
 * The Vue and Svelte compilers are optional peers: loading an absent one
 * rejects.
 */
export const frameworkUsageExtractors: readonly (readonly [
  extension: string,
  loadExtractor: () => Promise<FieldUsageExtractor>,
])[] = [
  [
    '.vue',
    async () =>
      (await import('@intlayer/vue-compiler')).extractVueIntlayerFieldUsage,
  ],
  [
    '.svelte',
    async () =>
      (await import('@intlayer/svelte-compiler'))
        .extractSvelteIntlayerFieldUsage,
  ],
  ['.astro', async () => extractAstroFieldUsage],
];
