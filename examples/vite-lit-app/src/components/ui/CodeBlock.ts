import { html, nothing, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { type StyleInfo, styleMap } from 'lit/directives/style-map.js';
import type { ThemedToken } from 'shiki/core';
import { cn } from './cn';
import type { CodeLanguage } from './highlighter';
import { ShowcaseElement } from './ShowcaseElement';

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
const getHangingIndentStyle = (line: ThemedToken[]): StyleInfo => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return {
    paddingInlineStart: hangingIndent,
    textIndent: `-${hangingIndent}`,
  };
};

/** The tokens of a line, coloured by the theme through the `.code-token` rule. */
const renderTokens = (line: ThemedToken[]): TemplateResult[] =>
  line.map(
    (token) =>
      // One line of markup per token: the pre-rendered page holds thousands
      // prettier-ignore
      html`<span class="code-token" style=${styleMap(token.htmlStyle ?? {})}>${token.content}</span>`
  );

/**
 * Code highlighted with Shiki, in the light and dark GitHub themes. The code
 * is in the HTML from the first render (and in the pre-rendered page), then
 * highlighted once the block has been on screen: an inactive tab never
 * intersects, so it is highlighted when shown.
 */
@customElement('code-block')
export class CodeBlock extends ShowcaseElement {
  @property() code = '';

  @property() language: CodeLanguage = 'typescript';

  /** Renders a `<code>` inside text instead of a `<pre>` block. */
  @property({ type: Boolean }) inline = false;

  /** Classes of the `<pre>` (or inline `<code>`): the host has no box. */
  @property() blockClass = '';

  /** Indents wrapped lines under their first line. Off for editors. */
  @property({ attribute: false }) hasHangingIndent = true;

  /** Hides the block from assistive technologies, as in an editor. */
  @property({ type: Boolean }) decorative = false;

  /** Classes of one line, such as a highlight on the current locale. */
  @property({ attribute: false }) getLineClassName?: (
    lineIndex: number
  ) => string | undefined;

  @state() private hasBeenVisible = false;

  private visibilityObserver?: IntersectionObserver;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.visibilityObserver?.disconnect();
  }

  protected override firstUpdated(): void {
    const element = this.firstElementChild;

    if (!element) return;

    this.visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        this.hasBeenVisible = true;
        this.visibilityObserver?.disconnect();
      },
      { rootMargin: '400px' }
    );
    this.visibilityObserver.observe(element);
  }

  protected override updated(): void {
    if (!this.hasBeenVisible || readTokens(this.code, this.language)) return;

    const { language } = this;

    // The highlighter and each grammar are separate chunks
    loadHighlighterModule()
      .then((loadedModule) => loadedModule.loadLanguage(language))
      .then(() => {
        if (language === this.language) this.requestUpdate();
      })
      .catch(() => {
        // Leave the code plain if a grammar fails to load
      });
  }

  protected override render(): TemplateResult {
    const lines =
      (this.hasBeenVisible
        ? readTokens(this.code, this.language)
        : undefined) ?? toPlainLines(this.code);
    const ariaHidden = this.decorative ? 'true' : nothing;

    if (this.inline) {
      return html`<code
        dir="ltr"
        aria-hidden=${ariaHidden}
        class=${cn('font-mono', this.blockClass)}
        >${lines.map(
          (line, lineIndex) =>
            html`<span
              >${lineIndex > 0 ? '\n' : nothing}${renderTokens(line)}</span
            >`
        )}</code
      >`;
    }

    // Code reads left to right, on Arabic and Hebrew pages too
    return html`<pre
      dir="ltr"
      aria-hidden=${ariaHidden}
      class=${cn('font-mono text-xs', this.blockClass)}
    ><code>${lines.map(
      (line, lineIndex) =>
        // No whitespace inside <pre>, and one line of markup per code line
        // prettier-ignore
        html`<span class=${cn('block', this.getLineClassName?.(lineIndex))}><span class="block min-h-[1lh]" style=${styleMap(this.hasHangingIndent ? getHangingIndentStyle(line) : {})}>${renderTokens(line)}</span></span>`
    )}</code></pre>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'code-block': CodeBlock;
  }
}
