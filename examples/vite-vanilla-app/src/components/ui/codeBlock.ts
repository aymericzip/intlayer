import type { ThemedToken } from 'shiki/core';
import type { CodeLanguage } from './highlighter';
import { cn, html, type SafeHtml, unsafeHtml } from './html';

type HighlighterModule = typeof import('./highlighter');

/** The highlighter module, once its chunk is loaded. */
let highlighterModule: HighlighterModule | undefined;

const loadHighlighterModule = async (): Promise<HighlighterModule> => {
  highlighterModule ??= await import('./highlighter');

  return highlighterModule;
};

/** Highlights already computed, shared by every block of the page. */
const tokenCache = new Map<string, ThemedToken[][]>();
const TOKEN_CACHE_SIZE = 300;

/** Tokens of the code, or `undefined` while Shiki or the grammar loads. */
const readTokens = (
  code: string,
  language: CodeLanguage
): ThemedToken[][] | undefined => {
  const cacheKey = `${language}\n${code}`;
  const cachedLines = tokenCache.get(cacheKey);

  if (cachedLines) return cachedLines;

  const lines = highlighterModule?.tokenizeCode(code, language);

  if (lines) {
    // Editors tokenize on each keystroke: forget the oldest entries
    if (tokenCache.size >= TOKEN_CACHE_SIZE) {
      const oldestKey = tokenCache.keys().next().value;

      if (oldestKey !== undefined) tokenCache.delete(oldestKey);
    }
    tokenCache.set(cacheKey, lines);
  }

  return lines;
};

/** Picks the language of a file from its extension. */
export const getLanguageFromFileName = (fileName: string): CodeLanguage => {
  if (fileName.endsWith('.md')) return 'markdown';
  if (fileName.endsWith('.html')) return 'html';
  if (fileName.endsWith('.sh')) return 'shellscript';

  return 'typescript';
};

/** Plain lines, in the shape of the tokens, while Shiki is not ready. */
const toPlainLines = (code: string): ThemedToken[][] => {
  let offset = 0;

  return code.split('\n').map((lineText) => {
    const line = [{ content: lineText, offset }];
    offset += lineText.length + 1;

    return line;
  });
};

const getLineText = (line: ThemedToken[]): string =>
  line.map((token) => token.content).join('');

/**
 * Wrapped lines start two characters after the indentation of their first
 * line, so a long string stays readable inside its object.
 */
const getHangingIndentStyle = (line: ThemedToken[]): string => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return `padding-inline-start:${hangingIndent};text-indent:-${hangingIndent}`;
};

/** `{ color: 'red' }` → `color:red`, for a `style` attribute. */
const toStyleAttribute = (style: ThemedToken['htmlStyle']): string =>
  Object.entries(style ?? {})
    .map(([property, value]) => `${property}:${value}`)
    .join(';');

/** Tokens of one line, coloured by the theme through the `.code-token` rule. */
const renderTokens = (line: ThemedToken[]): SafeHtml =>
  html`${line.map(
    (token) =>
      html`<span class="code-token" style="${toStyleAttribute(token.htmlStyle)}"
        >${token.content}</span
      >`
  )}`;

type CodeBlockOptions = {
  code: string;
  language?: CodeLanguage;
  className?: string;
  /** Renders a `<code>` inside text instead of a `<pre>` block. */
  inline?: boolean;
  /** Classes of one line, such as a highlight on the current locale. */
  getLineClassName?: (lineIndex: number) => string | undefined;
  /** Indents wrapped lines under their first line. Off for editors. */
  hasHangingIndent?: boolean;
  isAriaHidden?: boolean;
};

/**
 * Code highlighted with Shiki, in the light and dark GitHub themes. Rendered
 * as plain text until Shiki is loaded (always on the server, so the code is in
 * the HTML), then coloured in place by `highlightCodeBlocks`.
 */
export const codeBlock = ({
  code,
  language = 'typescript',
  className,
  inline = false,
  getLineClassName,
  hasHangingIndent = true,
  isAriaHidden = false,
}: CodeBlockOptions): SafeHtml => {
  const tokens = readTokens(code, language);
  const lines = tokens ?? toPlainLines(code);
  const attributes = html`data-code-language="${language}"
  data-highlighted="${tokens ? 'true' : 'false'}"
  dir="ltr"${isAriaHidden ? unsafeHtml(' aria-hidden="true"') : ''}`;

  if (inline) {
    // No whitespace between the tags: it would show in the text
    return html`<code ${attributes} class="${cn('font-mono', className)}"
      >${lines.map(
        (line, lineIndex) =>
          html`${lineIndex > 0 ? '\n' : ''}<span data-code-line
              >${renderTokens(line)}</span
            >`
      )}</code
    >`;
  }

  return html`<pre
    ${attributes}
    class="${cn('font-mono text-xs', className)}"
  ><code>${lines.map(
    (line, lineIndex) =>
      html`<span class="${cn('block', getLineClassName?.(lineIndex))}"
        ><span
          data-code-line
          class="block min-h-[1lh]"
          style="${hasHangingIndent ? getHangingIndentStyle(line) : ''}"
          >${renderTokens(line)}</span
        ></span
      >`
  )}</code></pre>`;
};

/** Code of a rendered block, read back from its lines. */
const readBlockCode = (lineElements: HTMLElement[]): string =>
  lineElements.map((lineElement) => lineElement.textContent ?? '').join('\n');

/** Colours a rendered block in place: its lines and layout are kept. */
const applyTokens = async (block: HTMLElement): Promise<void> => {
  const language = block.dataset.codeLanguage as CodeLanguage;
  const lineElements = [
    ...block.querySelectorAll<HTMLElement>('[data-code-line]'),
  ];
  const code = readBlockCode(lineElements);

  // The highlighter and each grammar are separate chunks
  const loadedModule = await loadHighlighterModule();
  await loadedModule.loadLanguage(language);

  const lines = readTokens(code, language);

  // The block changed meanwhile, or the grammar is missing: keep it plain
  if (!lines || readBlockCode(lineElements) !== code) return;

  lines.forEach((line, lineIndex) => {
    const lineElement = lineElements[lineIndex];

    if (lineElement) lineElement.innerHTML = renderTokens(line).__html;
  });
  block.dataset.highlighted = 'true';
};

let visibilityObserver: IntersectionObserver | undefined;

/**
 * Highlights the code blocks of `root` the first time they come near the
 * viewport. Blocks of a hidden tab never intersect, so they are highlighted
 * once their tab is shown.
 */
export const highlightCodeBlocks = (root: ParentNode): void => {
  visibilityObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        visibilityObserver?.unobserve(entry.target);
        applyTokens(entry.target as HTMLElement).catch(() => {
          // Leave the code plain if a grammar fails to load
        });
      }
    },
    { rootMargin: '400px' }
  );

  for (const block of root.querySelectorAll<HTMLElement>(
    '[data-code-language][data-highlighted="false"]'
  )) {
    visibilityObserver.observe(block);
  }
};
