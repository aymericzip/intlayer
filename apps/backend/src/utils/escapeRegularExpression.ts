/** Escapes the characters of a string that a regular expression interprets. */
export const escapeRegularExpression = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
