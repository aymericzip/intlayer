/** Escapes `value` for embedding in a regular expression as a literal. */
export const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
