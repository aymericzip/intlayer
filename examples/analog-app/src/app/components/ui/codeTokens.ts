import type { ThemedToken } from 'shiki/core';
import type { CodeLanguage } from './highlighter';

type HighlighterModule = typeof import('./highlighter');

/** The highlighter module, once its chunk is loaded. */
let highlighterModule: HighlighterModule | undefined;

/** Highlights already computed, shared by every block of the page. */
const tokenCache = new Map<string, ThemedToken[][]>();
const TOKEN_CACHE_SIZE = 300;

/** One line of code: its tokens and its offset, a stable track key. */
export type CodeLine = {
  startOffset: number;
  tokens: ThemedToken[];
};

/**
 * Fetches the highlighter, then the grammar of the language: each is its own
 * chunk, loaded the first time a block needs it.
 */
export const loadHighlighting = async (
  language: CodeLanguage
): Promise<void> => {
  highlighterModule ??= await import('./highlighter');
  await highlighterModule.loadLanguage(language);
};

/** Tokens of the code, or `undefined` while Shiki is not ready. */
export const readTokens = (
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

/** Plain lines, in the shape of the tokens, while Shiki is not ready. */
export const toPlainLines = (code: string): ThemedToken[][] => {
  let offset = 0;

  return code.split('\n').map((lineText) => {
    const line = [{ content: lineText, offset }];
    offset += lineText.length + 1;

    return line;
  });
};

const getLineText = (tokens: ThemedToken[]): string =>
  tokens.map((token) => token.content).join('');

export const toCodeLines = (lines: ThemedToken[][]): CodeLine[] => {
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
export const getHangingIndentStyle = (
  tokens: ThemedToken[]
): Record<string, string> => {
  const indentation = /^\s*/.exec(getLineText(tokens))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return {
    'padding-inline-start': hangingIndent,
    'text-indent': `-${hangingIndent}`,
  };
};

/** Picks the language of a file from its extension. */
export const getLanguageFromFileName = (fileName: string): CodeLanguage => {
  if (fileName.endsWith('.html')) return 'html';
  if (fileName.endsWith('.md')) return 'markdown';
  if (fileName.endsWith('.sh')) return 'shellscript';

  return 'typescript';
};
