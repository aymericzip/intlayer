/**
 * Collapses the whitespace HTML collapses. No-break spaces render as such
 * (`10&nbsp;€`, French `Bonjour&nbsp;!`), so they are kept.
 */
export const collapseHtmlWhitespace = (text: string): string =>
  text.replace(/[ \t\r\n\f]+/g, ' ');

/** Offsets of `code` between `start` and `end`, outer HTML whitespace excluded. */
export const trimHtmlWhitespaceSpan = (
  code: string,
  start: number,
  end: number
): { start: number; end: number } => {
  const source = code.slice(start, end);
  const leadingLength = /^[ \t\r\n\f]*/.exec(source)?.[0].length ?? 0;
  const trailingLength = /[ \t\r\n\f]*$/.exec(source)?.[0].length ?? 0;

  return leadingLength === source.length
    ? { start, end }
    : { start: start + leadingLength, end: end - trailingLength };
};
