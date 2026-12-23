import type { ThemedToken } from 'shiki/core';
import type { StyleValue } from 'vue';
import type { CodeLanguage } from './highlighter';

type HighlighterModule = typeof import('./highlighter');

/** The highlighter module, once its chunk is loaded. */
let highlighterModule: HighlighterModule | undefined;

/** Loads the highlighter chunk, then the grammar of the language. */
export const loadHighlighting = async (
  language: CodeLanguage
): Promise<void> => {
  highlighterModule ??= await import('./highlighter');

  await highlighterModule.loadLanguage(language);
};

/** Highlights already computed, shared by every block of the page. */
const tokenCache = new Map<string, ThemedToken[][]>();
const TOKEN_CACHE_SIZE = 300;

/**
 * Tokens of the code, from the cache or Shiki, or `undefined` while the
 * highlighter or the grammar is not loaded.
 */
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

/** Picks the language of a file from its extension. */
export const getLanguageFromFileName = (fileName: string): CodeLanguage => {
  if (fileName.endsWith('.vue')) return 'vue';
  if (fileName.endsWith('.tsx') || fileName.endsWith('.jsx')) return 'tsx';
  if (fileName.endsWith('.md')) return 'markdown';
  if (fileName.endsWith('.html')) return 'html';
  if (fileName.endsWith('.sh')) return 'shellscript';

  return 'typescript';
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

const getLineText = (line: ThemedToken[]): string =>
  line.map((token) => token.content).join('');

/** One line of a code block. */
export type CodeLine = {
  /** Offset of the line in the code: a stable key, unlike its index. */
  startOffset: number;
  tokens: ThemedToken[];
};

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
export const getHangingIndentStyle = (line: ThemedToken[]): StyleValue => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return {
    paddingInlineStart: hangingIndent,
    textIndent: `-${hangingIndent}`,
  };
};
