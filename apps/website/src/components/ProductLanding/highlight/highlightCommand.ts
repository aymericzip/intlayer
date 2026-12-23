import type { HighlightedLine } from './highlightedLine';

/** Colours Shiki gives to a command, in the themes of the code blocks. */
const COMMAND_STYLES = {
  program: { '--shiki-light': '#6F42C1', '--shiki-dark': '#B392F0' },
  argument: { '--shiki-light': '#032F62', '--shiki-dark': '#9ECBFF' },
  flag: { '--shiki-light': '#005CC5', '--shiki-dark': '#79B8FF' },
  variable: { '--shiki-light': '#24292E', '--shiki-dark': '#E1E4E8' },
} as const;

const getWordStyle = (word: string, isFirst: boolean) => {
  if (isFirst) return COMMAND_STYLES.program;
  if (word.startsWith('-')) return COMMAND_STYLES.flag;
  if (word.startsWith('$')) return COMMAND_STYLES.variable;
  return COMMAND_STYLES.argument;
};

/**
 * Tokens of a one-line command, coloured as Shiki does but without loading it:
 * a command at the top of a page is coloured in the HTML already.
 */
export const highlightCommand = (command: string): HighlightedLine =>
  // Quoted arguments may hold spaces
  (command.match(/\s+|(?:"[^"]*"|[^\s"])+/g) ?? []).map((content, index) =>
    content.trim() === ''
      ? { content }
      : { content, style: getWordStyle(content, index === 0) }
  );
