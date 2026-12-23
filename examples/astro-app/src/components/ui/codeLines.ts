import type { ThemedToken } from 'shiki/core';
import type { CodeLanguage } from './highlighter';

/** Picks the language of a file from its extension. */
export const getLanguageFromFileName = (fileName: string): CodeLanguage => {
  if (fileName.endsWith('.tsx') || fileName.endsWith('.jsx')) return 'tsx';
  if (fileName.endsWith('.md')) return 'markdown';
  if (fileName.endsWith('.astro')) return 'astro';
  if (fileName.endsWith('.svelte')) return 'svelte';
  if (fileName.endsWith('.vue')) return 'vue';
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
 * line, so a long string stays readable inside its object. Returns the CSS
 * declarations, shared by the React and the Astro code blocks.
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
