export type TextPart = { content: string; isCommand: boolean };

/** Commands of the Intlayer CLI, and options quoted on their own, with or without backticks. */
const COMMAND_PATTERN =
  /`?((?:npx )?\bintlayer (?:doc (?:translate|review)|init ci|config push|extract|fill|init|live|login|test)(?![\w-])(?: --mode review)?|--mode review|--[a-z][a-z-]*)`?/g;

/**
 * Separates the commands of a text from its words.
 *
 * @param text - Plain text, in any language.
 */
export const splitCommands = (text: string): TextPart[] => {
  const parts: TextPart[] = [];
  let offset = 0;

  for (const { 0: match, 1: command, index } of text.matchAll(
    COMMAND_PATTERN
  )) {
    if (index > offset) {
      parts.push({ content: text.slice(offset, index), isCommand: false });
    }
    parts.push({ content: command, isCommand: true });
    offset = index + match.length;
  }

  if (offset < text.length) {
    parts.push({ content: text.slice(offset), isCommand: false });
  }

  return parts;
};
