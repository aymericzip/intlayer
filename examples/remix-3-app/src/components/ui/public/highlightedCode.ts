import type { ThemedToken } from 'shiki/core';
import { getHangingIndent } from './codeLines';
import type { CodeLanguage } from './highlighter';

/** Text of the lines rendered by `CodeBlock`, one `.block` span each. */
const readCode = (codeElement: HTMLElement): string =>
  [...codeElement.children].map((line) => line.textContent ?? '').join('\n');

/** One line, as `CodeBlock` renders it on the server, with its tokens. */
const createLine = (
  tokens: ThemedToken[],
  hasHangingIndent: boolean
): HTMLSpanElement => {
  const line = document.createElement('span');
  const lineContent = document.createElement('span');

  line.className = 'block';
  lineContent.className = 'block min-h-[1lh]';

  if (hasHangingIndent) {
    const { paddingInlineStart, textIndent } = getHangingIndent(tokens);

    lineContent.style.paddingInlineStart = paddingInlineStart;
    lineContent.style.textIndent = textIndent;
  }

  for (const token of tokens) {
    const tokenElement = document.createElement('span');

    tokenElement.className = 'code-token';
    tokenElement.textContent = token.content;

    for (const [property, value] of Object.entries(token.htmlStyle ?? {})) {
      tokenElement.style.setProperty(property, value);
    }
    lineContent.append(tokenElement);
  }
  line.append(lineContent);

  return line;
};

/**
 * `<highlighted-code>`: a long file sent as plain text, highlighted by Shiki
 * the first time it gets near the viewport. Inlined, the colors of every
 * token would weigh more than the code itself. Hidden blocks (inactive tabs)
 * never intersect, so they are highlighted once shown. The highlighter and
 * each grammar load on demand.
 *
 * The server renders it with `data-rmx-preserve-dom`: client navigations keep
 * the highlighted DOM instead of putting the plain text back.
 */
class HighlightedCode extends HTMLElement {
  private observer?: IntersectionObserver;

  connectedCallback(): void {
    if (this.hasAttribute('data-highlighted')) return;

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        this.observer?.disconnect();
        void this.highlight();
      },
      { rootMargin: '400px' }
    );
    this.observer.observe(this);
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
  }

  private async highlight(): Promise<void> {
    const codeElement = this.querySelector('code');
    const language = this.dataset.language as CodeLanguage | undefined;

    if (!codeElement || !language) return;

    const { loadLanguage, tokenizeCode } = await import('./highlighter');

    // Leave the code plain if a grammar fails to load
    await loadLanguage(language).catch(() => undefined);

    const lines = tokenizeCode(readCode(codeElement), language);

    if (!lines) return;

    codeElement.replaceChildren(
      ...lines.map((tokens) =>
        createLine(tokens, this.hasAttribute('data-hanging-indent'))
      )
    );
    this.setAttribute('data-highlighted', '');
  }
}

/** Registers `<highlighted-code>`, once. */
export const defineHighlightedCode = (): void => {
  if (!customElements.get('highlighted-code')) {
    customElements.define('highlighted-code', HighlightedCode);
  }
};
