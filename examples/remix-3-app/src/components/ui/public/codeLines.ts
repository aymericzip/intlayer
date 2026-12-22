import type { ThemedToken } from 'shiki/core';
import type { CodeLanguage } from './highlighter';

/** Picks the language of a file from its extension. */
export const getLanguageFromFileName = (fileName: string): CodeLanguage => {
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

/** Text of a tokenized line. */
export const getLineText = (line: ThemedToken[]): string =>
  line.map((token) => token.content).join('');

/**
 * Wrapped lines start two characters after the indentation of their first
 * line, so a long string stays readable inside its object.
 */
export const getHangingIndent = (
  line: ThemedToken[]
): { paddingInlineStart: string; textIndent: string } => {
  const indentation = /^\s*/.exec(getLineText(line))?.[0].length ?? 0;
  const hangingIndent = `${indentation + 2}ch`;

  return {
    paddingInlineStart: hangingIndent,
    textIndent: `-${hangingIndent}`,
  };
};

/** A tokenized line and where it starts. */
export type CodeLine = {
  /** Offset of the line in the code: a stable key, unlike its index. */
  startOffset: number;
  tokens: ThemedToken[];
};

/** Adds the start offset of each line, for the keys of the rendered lines. */
export const toCodeLines = (lines: ThemedToken[][]): CodeLine[] => {
  let startOffset = 0;

  return lines.map((tokens) => {
    const codeLine = { startOffset, tokens };
    startOffset += getLineText(tokens).length + 1;

    return codeLine;
  });
};
