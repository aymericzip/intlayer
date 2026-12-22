import type { Handle } from 'remix/component';
import type { ThemedToken } from 'shiki/core';
import { cn } from './public/cn';
import {
  getHangingIndent,
  toCodeLines,
  toPlainLines,
} from './public/codeLines';
import {
  CODE_LANGUAGES,
  type CodeLanguage,
  loadLanguage,
  tokenizeCode,
} from './public/highlighter';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      /** Long code highlighted in the browser: `public/highlightedCode.ts`. */
      'highlighted-code': IntrinsicElements['div'];
    }
  }
}

/** Loads every grammar once, before the server renders its first page. */
export const prepareHighlighter = async (): Promise<void> => {
  await Promise.all(CODE_LANGUAGES.map(loadLanguage));
};

type CodeBlockProps = {
  code: string;
  language?: CodeLanguage;
  class?: string;
  /** Renders a `<code>` inside text instead of a `<pre>` block. */
  inline?: boolean;
  /** Classes of one line, such as a highlight on the current locale. */
  getLineClass?: (lineIndex: number) => string | undefined;
  /** Indents wrapped lines under their first line. */
  hasHangingIndent?: boolean;
  /**
   * Sends the code as plain text, highlighted in the browser once it nears the
   * viewport. For the long files of the Code tabs.
   */
  isHighlightedInBrowser?: boolean;
  isHidden?: boolean;
};

/** One token, colored by the theme through the `.code-token` rule. */
const renderTokens = (tokens: ThemedToken[]) =>
  tokens.map((token) => (
    <span key={token.offset} class="code-token" style={token.htmlStyle}>
      {token.content}
    </span>
  ));

/**
 * Code highlighted with Shiki on the server, in the light and dark GitHub
 * themes: the HTML ships the colored tokens and the page loads no highlighter.
 * Long files are sent plain and highlighted in the browser instead.
 */
export const CodeBlock = (handle: Handle<CodeBlockProps>) => () => {
  const {
    code,
    language = 'tsx',
    class: className,
    inline = false,
    getLineClass,
    hasHangingIndent = true,
    isHighlightedInBrowser = false,
    isHidden,
  } = handle.props;
  const lines = isHighlightedInBrowser
    ? toPlainLines(code)
    : (tokenizeCode(code, language) ?? toPlainLines(code));

  if (inline) {
    return (
      <code dir="ltr" aria-hidden={isHidden} class={cn('font-mono', className)}>
        {toCodeLines(lines).map(({ startOffset, tokens }) => (
          <span key={startOffset}>
            {startOffset > 0 && '\n'}
            {renderTokens(tokens)}
          </span>
        ))}
      </code>
    );
  }

  const codeElement = (
    <code>
      {toCodeLines(lines).map(({ startOffset, tokens }, lineIndex) => (
        <span key={startOffset} class={cn('block', getLineClass?.(lineIndex))}>
          <span
            class="block min-h-[1lh]"
            style={hasHangingIndent ? getHangingIndent(tokens) : undefined}
          >
            {renderTokens(tokens)}
          </span>
        </span>
      ))}
    </code>
  );

  // Code reads left to right, on Arabic and Hebrew pages too
  const block = (
    <pre
      dir="ltr"
      aria-hidden={isHidden}
      class={cn('font-mono text-xs', className)}
    >
      {codeElement}
    </pre>
  );

  if (!isHighlightedInBrowser) return block;

  return (
    <highlighted-code
      data-language={language}
      data-hanging-indent={hasHangingIndent || undefined}
      data-rmx-preserve-dom
      class="block"
    >
      {block}
    </highlighted-code>
  );
};
