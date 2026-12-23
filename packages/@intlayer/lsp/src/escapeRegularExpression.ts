/** Escape `content` so a regular expression matches it literally. */
export const escapeRegularExpression = (content: string): string =>
  content.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
