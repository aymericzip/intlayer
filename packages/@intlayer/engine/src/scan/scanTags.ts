/**
 * Linear-time tag scanning for the regex-free parts of the HTML / XML parsing.
 *
 * Patterns such as `/<meta\b[^>]*>/g` or `/<script[\s\S]*?<\/script>/g` are
 * quadratic on a document made of many unclosed openings (`'<meta'.repeat(n)`):
 * every start position scans to the end before failing. These helpers search
 * forward only and stop at the first opening that never closes, so a fetched
 * page cannot block the event loop (ReDoS).
 */

/** An opening tag: `<name attributes>`. */
export type OpeningTag = {
  /** The tag as written, from `<` to `>`. */
  source: string;
  /** Text between the tag name and `>`. */
  attributes: string;
  /** Index of `<`. */
  start: number;
  /** Index right after `>`. */
  end: number;
};

/** An element: an opening tag, its content and its closing tag. */
export type TagElement = {
  /** Text between the tag name and the opening `>`. */
  attributes: string;
  /** Raw content between the opening and the closing tag. */
  content: string;
  /** Index of the opening `<`. */
  start: number;
  /** Index right after the closing `>`. */
  end: number;
};

/**
 * Every opening tag whose name matches `tagNamePattern` (a regex source, case
 * insensitive, e.g. `'meta'` or `'(?:\\w+:)?link'`), in document order.
 */
export const findOpeningTags = (
  html: string,
  tagNamePattern: string
): OpeningTag[] => {
  const openingPattern = new RegExp(`<(?:${tagNamePattern})(?!\\w)`, 'gi');
  const tags: OpeningTag[] = [];

  for (
    let match = openingPattern.exec(html);
    match !== null;
    match = openingPattern.exec(html)
  ) {
    const attributesStart = match.index + match[0].length;
    const closeIndex = html.indexOf('>', attributesStart);
    // No later opening can close either
    if (closeIndex === -1) break;

    tags.push({
      source: html.slice(match.index, closeIndex + 1),
      attributes: html.slice(attributesStart, closeIndex),
      start: match.index,
      end: closeIndex + 1,
    });
    openingPattern.lastIndex = closeIndex + 1;
  }

  return tags;
};

/**
 * Every element whose tag name matches `tagNamePattern` (see
 * {@link findOpeningTags}), from its opening tag to the next matching closing
 * tag. Elements do not nest: the first closing tag ends the element.
 */
export const findElements = (
  html: string,
  tagNamePattern: string
): TagElement[] => {
  const openingPattern = new RegExp(`<(?:${tagNamePattern})(?!\\w)`, 'gi');
  const closingPattern = new RegExp(`</(?:${tagNamePattern})\\s*>`, 'gi');
  const elements: TagElement[] = [];

  for (
    let match = openingPattern.exec(html);
    match !== null;
    match = openingPattern.exec(html)
  ) {
    const attributesStart = match.index + match[0].length;
    const openingEnd = html.indexOf('>', attributesStart);
    if (openingEnd === -1) break;

    closingPattern.lastIndex = openingEnd + 1;
    const closingMatch = closingPattern.exec(html);
    // No later element can close either
    if (!closingMatch) break;

    const end = closingMatch.index + closingMatch[0].length;
    elements.push({
      attributes: html.slice(attributesStart, openingEnd),
      content: html.slice(openingEnd + 1, closingMatch.index),
      start: match.index,
      end,
    });
    openingPattern.lastIndex = end;
  }

  return elements;
};

/** Replaces each `[start, end)` range of `text`, given in order, by `replacement`. */
const replaceRanges = (
  text: string,
  ranges: readonly { start: number; end: number }[],
  replacement: string
): string => {
  let result = '';
  let lastIndex = 0;
  for (const { start, end } of ranges) {
    result += text.slice(lastIndex, start) + replacement;
    lastIndex = end;
  }
  return result + text.slice(lastIndex);
};

/** Replaces every element matching `tagNamePattern` by `replacement`. */
export const replaceElements = (
  html: string,
  tagNamePattern: string,
  replacement: string
): string =>
  replaceRanges(html, findElements(html, tagNamePattern), replacement);

/** Replaces every `<!-- … -->` comment by `replacement`. */
export const replaceComments = (html: string, replacement: string): string => {
  const ranges: { start: number; end: number }[] = [];

  for (
    let start = html.indexOf('<!--');
    start !== -1;
    start = html.indexOf('<!--', ranges[ranges.length - 1]?.end)
  ) {
    const closeIndex = html.indexOf('-->', start + 4);
    if (closeIndex === -1) break;
    ranges.push({ start, end: closeIndex + 3 });
  }

  return replaceRanges(html, ranges, replacement);
};

/**
 * Replaces every tag (`<` … `>`, at least one character inside, like
 * `/<[^>]+>/g`) by `replacement`.
 */
export const replaceTags = (html: string, replacement: string): string => {
  const ranges: { start: number; end: number }[] = [];
  let searchIndex = 0;

  while (searchIndex < html.length) {
    const start = html.indexOf('<', searchIndex);
    if (start === -1) break;

    const closeIndex = html.indexOf('>', start + 1);
    if (closeIndex === -1) break;

    // `<>` is text: retry from the next character
    if (closeIndex === start + 1) {
      searchIndex = start + 1;
      continue;
    }

    ranges.push({ start, end: closeIndex + 1 });
    searchIndex = closeIndex + 1;
  }

  return replaceRanges(html, ranges, replacement);
};
