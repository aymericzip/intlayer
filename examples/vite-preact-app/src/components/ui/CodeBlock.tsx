import type { FunctionComponent, CSSProperties, RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ThemedToken } from 'shiki/core';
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

/**
 * Becomes `true` the first time the element is on screen. Hidden elements, such
 * as an inactive tab, never intersect, so they are highlighted once shown.
 */
const useHasBeenVisible = (elementRef: RefObject<HTMLElement | null>) => {
  const [hasBeenVisible, setHasBeenVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || hasBeenVisible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        setHasBeenVisible(true);
        observer.disconnect();
      },
      { rootMargin: '400px' }
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [elementRef, hasBeenVisible]);

  return hasBeenVisible;
};

/**
 * Lines of the code, highlighted by Shiki once the block has been visible.
 * Before that, the plain code: it is already in the HTML, for people without
 * JavaScript and for crawlers.
 */
const useHighlightedLines = (
  code: string,
  language: CodeLanguage,
  elementRef: RefObject<HTMLElement | null>
): ThemedToken[][] | undefined => {
  const hasBeenVisible = useHasBeenVisible(elementRef);
  const [, setLoadedLanguage] = useState<CodeLanguage>();
  const lines = hasBeenVisible ? readTokens(code, language) : undefined;
  const isPending = hasBeenVisible && !lines;

  useEffect(() => {
    if (!isPending) return;

    let isCurrent = true;

    // The highlighter and each grammar are separate chunks
    loadHighlighterModule()
      .then((loadedModule) => loadedModule.loadLanguage(language))
      .then(() => {
        if (isCurrent) setLoadedLanguage(language);
      })
      .catch(() => {
        // Leave the code plain if a grammar fails to load
      });

    return () => {
      isCurrent = false;
    };
  }, [isPending, language]);

  return lines;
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

type CodeLine = {
  /** Offset of the line in the code: a stable key, unlike its index. */
  startOffset: number;
  tokens: ThemedToken[];
};

const toCodeLines = (lines: ThemedToken[][]): CodeLine[] => {
  let startOffset = 0;

  return lines.map((tokens) => {
    const codeLine = { startOffset, tokens };
    startOffset += getLineText(tokens).length + 1;

    return codeLine;
  });
};

/**
 * Wrapped lines start two characters after the indentation of their first
 * line, so a long string stays readable inside its object.
 */
const getHangingIndentStyle = (line: ThemedToken[]): CSSProperties => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return {
    paddingInlineStart: hangingIndent,
    textIndent: `-${hangingIndent}`,
  };
};

/** One token, coloured by the theme through the `.code-token` rule. */
const Tokens: FunctionComponent<{ line: ThemedToken[] }> = ({ line }) =>
  line.map((token) => (
    <span
      key={token.offset}
      className="code-token"
      style={token.htmlStyle as CSSProperties}
    >
      {token.content}
    </span>
  ));

type CodeBlockProps = {
  code: string;
  language?: CodeLanguage;
  className?: string;
  /** Renders a `<code>` inside text instead of a `<pre>` block. */
  inline?: boolean;
  /** Classes of one line, such as a highlight on the current locale. */
  getLineClassName?: (lineIndex: number) => string | undefined;
  /** Indents wrapped lines under their first line. Off for editors. */
  hasHangingIndent?: boolean;
  'aria-hidden'?: boolean;
};

/**
 * Code highlighted with Shiki, in the light and dark GitHub themes. The code
 * is in the HTML from the first render, highlighted or not.
 */
export const CodeBlock: FunctionComponent<CodeBlockProps> = ({
  code,
  language = 'tsx',
  className,
  inline = false,
  getLineClassName,
  hasHangingIndent = true,
  'aria-hidden': isHidden,
}) => {
  const elementRef = useRef<HTMLElement>(null);
  const lines = toCodeLines(
    useHighlightedLines(code, language, elementRef) ?? toPlainLines(code)
  );

  if (inline) {
    return (
      <code
        ref={elementRef}
        dir="ltr"
        aria-hidden={isHidden}
        className={cn('font-mono', className)}
      >
        {lines.map(({ startOffset, tokens }) => (
          <span key={startOffset}>
            {startOffset > 0 && '\n'}
            <Tokens line={tokens} />
          </span>
        ))}
      </code>
    );
  }

  return (
    <pre
      ref={(element) => {
        elementRef.current = element;
      }}
      // Code reads left to right, on Arabic and Hebrew pages too
      dir="ltr"
      aria-hidden={isHidden}
      className={cn('font-mono text-xs', className)}
    >
      <code>
        {lines.map(({ startOffset, tokens }, lineIndex) => (
          <span
            key={startOffset}
            className={cn('block', getLineClassName?.(lineIndex))}
          >
            <span
              className="block min-h-[1lh]"
              style={
                hasHangingIndent ? getHangingIndentStyle(tokens) : undefined
              }
            >
              <Tokens line={tokens} />
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
};
