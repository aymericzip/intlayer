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

/** Body of a `<script>` or `<style>`: Babel follows the reads of the scripts. */
const SCRIPT_OR_STYLE_BODY_PATTERN =
  /(<(script|style)\b[^>]*>)[\s\S]*?<\/\2\s*>/g;

/** Quoted strings holding no interpolation, whose text is no variable read. */
const STRING_LITERAL_PATTERN = /(['"])(?:(?!\1|\$\{)[^\\\n]|\\.)*\1/g;

/** `.title`, `?.title`, `!.title`, `['title']` or `?.['title']`. */
const MEMBER_READ_SOURCE = String.raw`\s*!?\s*(?:\??\.\s*([\w$]+)|(?:\?\.\s*)?\[\s*(['"\`])([^'"\`$]+)\2\s*\])`;

/** Lists the `{…}` expressions of a template, nested braces included. */
const getTemplateExpressions = (template: string): string[] => {
  const markup = template.replace(SCRIPT_OR_STYLE_BODY_PATTERN, '$1');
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

  return expressions;
};

/**
 * Reads the accesses to the frontmatter variables of an Astro template, out of
 * sight of Babel's scope analysis: `variableName.fieldName`, with optional
 * chaining or a quoted key. A variable used whole (`<Card {...content} />`,
 * `content[key]`) keeps every field.
 */
export const extractAstroFieldUsage: FieldUsageExtractor = (code, bindings) => {
  const template = code.replace(ASTRO_FRONTMATTER_PATTERN, '');
  const templateExpressions = getTemplateExpressions(template);
  const fieldsByDictionaryKey = new Map<string, Set<string>>();
  const untrackedDictionaryKeys = new Set<string>();

  for (const { variableName, dictionaryKey } of bindings) {
    // `...content` is a read, `other.content` is not
    const mentionSource = String.raw`(?<![\w$-]|(?<!\.\.)\.)${escapeRegExp(variableName)}(?![\w$-])`;
    const memberReadPattern = new RegExp(
      `${mentionSource}${MEMBER_READ_SOURCE}`,
      'g'
    );
    // Neither tested (`content && …`, `content ? …`), nor the name of an
    // attribute or of a property
    const wholeReadPattern = new RegExp(
      String.raw`${mentionSource}(?!\s*(?:&&|\?(?![.?])|:|=(?![=>])))`
    );

    const fields = fieldsByDictionaryKey.get(dictionaryKey) ?? new Set();
    const accesses = [...template.matchAll(memberReadPattern)];
    const isReadWhole = templateExpressions.some((expression) =>
      wholeReadPattern.test(
        expression
          .replace(memberReadPattern, '')
          .replace(STRING_LITERAL_PATTERN, '')
      )
    );

    if (accesses.length === 0 || isReadWhole) {
      untrackedDictionaryKeys.add(dictionaryKey);
    }
    for (const access of accesses) fields.add((access[1] ?? access[3])!);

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
