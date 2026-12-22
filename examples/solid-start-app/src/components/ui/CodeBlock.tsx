import type { ThemedToken } from 'shiki/core';
import {
  type Component,
  createEffect,
  createMemo,
  createSignal,
  type JSX,
  on,
  onCleanup,
} from 'solid-js';
import { cn } from './cn';
import type { CodeLanguage } from './highlighter';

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
  if (fileName.endsWith('.tsx') || fileName.endsWith('.jsx')) return 'tsx';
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
const getHangingIndentStyle = (line: ThemedToken[]): JSX.CSSProperties => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return {
    'padding-inline-start': hangingIndent,
    'text-indent': `-${hangingIndent}`,
  };
};

type CodeBlockProps = {
  code: string;
  language?: CodeLanguage;
  class?: string;
  /** Renders a `<code>` inside text instead of a `<pre>` block. */
  inline?: boolean;
  /** Classes of one line, such as a highlight on the current locale. */
  getLineClassName?: (lineIndex: number) => string | undefined;
  /** Indents wrapped lines under their first line. Off for editors. */
  hasHangingIndent?: boolean;
  'aria-hidden'?: 'true' | 'false';
};

/**
 * Code highlighted with Shiki, in the light and dark GitHub themes. The code
 * is in the HTML from the first render, highlighted or not.
 */
export const CodeBlock: Component<CodeBlockProps> = (props) => {
  const [element, setElement] = createSignal<HTMLElement>();
  const [visible, setVisible] = createSignal(false);
  const [loaded, setLoaded] = createSignal<CodeLanguage>();
  const language = () => props.language ?? 'tsx';

  // Highlight once the block comes near the viewport
  createEffect(
    on(element, (target) => {
      if (!target) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          observer.disconnect();
          setVisible(true);
        },
        { rootMargin: '400px' }
      );

      observer.observe(target);
      onCleanup(() => observer.disconnect());
    })
  );

  createEffect(
    on(
      () => visible() && language(),
      (requested) => {
        if (!requested) return;

        let isActive = true;

        loadHighlighterModule()
          .then((highlighter) => highlighter.loadLanguage(requested))
          .then(() => {
            if (isActive) setLoaded(requested);
          })
          .catch(() => {
            /* Keep the plain code when a grammar fails. */
          });
        onCleanup(() => {
          isActive = false;
        });
      }
    )
  );

  const lines = createMemo(() => {
    const tokens =
      loaded() === language() ? readTokens(props.code, language()) : undefined;
    return tokens ?? toPlainLines(props.code);
  });
  const renderTokens = (tokens: ThemedToken[]) =>
    tokens.map((token) => (
      <span class="code-token" style={token.htmlStyle as JSX.CSSProperties}>
        {token.content}
      </span>
    ));

  if (props.inline)
    return (
      <code
        ref={setElement}
        dir="ltr"
        aria-hidden={props['aria-hidden']}
        class={cn('font-mono', props.class)}
      >
        {lines().map((tokens, index) => (
          <span>
            {index > 0 && '\n'}
            {renderTokens(tokens)}
          </span>
        ))}
      </code>
    );

  return (
    <pre
      ref={setElement}
      dir="ltr"
      aria-hidden={props['aria-hidden']}
      class={cn('font-mono text-xs', props.class)}
    >
      <code>
        {lines().map((tokens, index) => (
          <span class={cn('block', props.getLineClassName?.(index))}>
            <span
              class="block min-h-[1lh]"
              style={
                props.hasHangingIndent === false
                  ? undefined
                  : getHangingIndentStyle(tokens)
              }
            >
              {renderTokens(tokens)}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
};
