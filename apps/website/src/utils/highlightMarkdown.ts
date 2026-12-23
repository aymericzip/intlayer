import { RuleType } from '@intlayer/core/markdown';
import {
  codeToHtml,
  transformerDiffLanguage,
} from '@intlayer/design-system/shiki-bundle';
import { resolveCodeLanguage } from '@intlayer/design-system/shiki-languages';
import {
  SHIKI_COLOR_REPLACEMENTS,
  SHIKI_THEMES,
} from '@intlayer/design-system/shiki-themes';
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
  transformerStyleToClass,
} from '@shikijs/transformers';
import type { ParsedMarkdown } from 'react-intlayer/markdown';

/**
 * Shape of the fenced/indented code block nodes produced by the markdown
 * parser. `attrs` carries the fence's inline attributes (`fileName`,
 * `packageManager`, …) straight through to the `code` renderer, which is also
 * how the highlighted markup is handed over.
 */
type CodeBlockNode = {
  type: string;
  lang?: string;
  text: string;
  attrs?: Record<string, unknown>;
};

/**
 * Turns inline `style` attributes into shared classes.
 *
 * Dual-theme output otherwise repeats `--shiki-light:#…;--shiki-dark:#…` on
 * every token, which is by far the bulkiest part of a highlighted document.
 * The instance is module-scoped so that its class names — and the stylesheet
 * they resolve against — stay identical across every page of a build.
 */
const styleToClassTransformer = transformerStyleToClass({
  classPrefix: 'shiki-',
});

const transformers = [
  transformerDiffLanguage,
  transformerNotationDiff(),
  transformerNotationHighlight(),
  transformerNotationWordHighlight(),
  transformerNotationErrorLevel(),
  styleToClassTransformer,
];

/**
 * Highlighted markup, keyed by language and source.
 *
 * A documentation page is prerendered once per locale while its code blocks
 * stay identical, so this turns all but the first locale into cache hits.
 */
const highlightCache = new Map<string, string>();

/** Highlights one snippet, reusing the shared cache. */
const highlightCode = async (
  code: string,
  lang: string | undefined
): Promise<string> => {
  const language = resolveCodeLanguage(lang).id;
  const cacheKey = `${language}\0${code}`;

  const cachedHtml = highlightCache.get(cacheKey);
  if (cachedHtml) return cachedHtml;

  const html = await codeToHtml(code, {
    lang: language,
    themes: SHIKI_THEMES,
    colorReplacements: SHIKI_COLOR_REPLACEMENTS,
    // Emit both palettes as CSS variables instead of a resolved colour, so a
    // single markup serves the light and the dark theme.
    defaultColor: false,
    transformers,
  });

  highlightCache.set(cacheKey, html);

  return html;
};

/** Depth-first collection of every code block node of a parsed markdown tree. */
const collectCodeBlockNodes = (node: unknown, collected: CodeBlockNode[]) => {
  if (Array.isArray(node)) {
    for (const child of node) collectCodeBlockNodes(child, collected);
    return;
  }

  if (!node || typeof node !== 'object') return;

  const candidate = node as CodeBlockNode;
  if (
    candidate.type === RuleType.codeBlock &&
    typeof candidate.text === 'string'
  ) {
    collected.push(candidate);
    return;
  }

  for (const value of Object.values(node)) {
    if (value && typeof value === 'object')
      collectCodeBlockNodes(value, collected);
  }
};

/**
 * Removes the `highlightedHtml` attributes written in the document itself
 * (`<code highlightedHtml="…">`): the renderer paints that attribute as is, so
 * only the markup generated here may use it.
 */
const removeAuthoredHighlightedHtml = (node: unknown): void => {
  if (!node || typeof node !== 'object') return;

  if (!Array.isArray(node)) {
    delete (node as Record<string, unknown>).highlightedHtml;
  }

  for (const value of Object.values(node)) {
    removeAuthoredHighlightedHtml(value);
  }
};

/**
 * Highlights every code block of a parsed markdown tree, in place.
 *
 * Running Shiki here — on the server, while the page is prerendered — is what
 * keeps its ~600 KB WASM engine and its per-language grammars out of the
 * browser entirely. Each node receives its markup as a `highlightedHtml`
 * attribute, which the `code` renderer paints directly.
 *
 * @param parsed - AST returned by `parseMarkdown`; mutated in place.
 * @returns The stylesheet resolving the classes used by the returned markup.
 *
 * @example
 * ```ts
 * const parsed = parseMarkdown(source);
 * const codeStyleSheet = await highlightMarkdownCodeBlocks(parsed);
 * ```
 */
export const highlightMarkdownCodeBlocks = async (
  parsed: ParsedMarkdown
): Promise<string> => {
  removeAuthoredHighlightedHtml(parsed.ast);

  const codeBlockNodes: CodeBlockNode[] = [];
  collectCodeBlockNodes(parsed.ast, codeBlockNodes);

  await Promise.all(
    codeBlockNodes.map(async (node) => {
      try {
        const highlightedHtml = await highlightCode(node.text, node.lang);
        node.attrs = { ...node.attrs, highlightedHtml };
      } catch {
        // An unhighlightable block simply falls back to the plain-text
        // rendering rather than failing the page.
      }
    })
  );

  return styleToClassTransformer.getCSS();
};
