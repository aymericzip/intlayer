import { LINK_TARGET_R, LINK_TEXT_R, TABLE_SEPARATOR_R } from './constants';
import { canScanAhead, countScan, failScan } from './limits';

/**
 * Linear scanners for the syntaxes whose regular expression backtracks: on a
 * crafted source, theirs took a quadratic to exponential time.
 */

/** A capture built by a scanner rather than by a regular expression. */
export const toCapture = (
  ...groups: (string | undefined)[]
): RegExpMatchArray => groups as unknown as RegExpMatchArray;

const SPACE = 32;
const NEWLINE = 10;
const BACKSLASH = 92;
const BACKTICK = 96;
const HASH = 35;
const PIPE = 124;
const TILDE = 126;

/** Position following the run of `code` starting at `from`. */
const skipRun = (source: string, code: number, from: number): number => {
  let end = from;

  while (source.charCodeAt(end) === code) end++;

  return end;
};

const isWhitespace = (code: number): boolean =>
  code === SPACE || code === NEWLINE || code === 9;

// ============================================================================
// INLINE FORMATS
// ============================================================================

/** Constructs whose content may hold a delimiter that closes nothing. */
const SKIPPED_LINK_R = /\[.*?\][([].*?[)\]]/y;
const SKIPPED_TAG_R = /<[^>\n\r\u2028\u2029]*>/y;
const SKIPPED_NEXT_TAG_R = /[^<\n\r\u2028\u2029]*<[^>\n\r\u2028\u2029]*>/y;
const SKIPPED_CODE_R = /`[^`\n\r\u2028\u2029]*`/y;
/** Characters that neither close a format nor open a construct. */
const PLAIN_FORMAT_R = /[^*_=~[<`\\]*/y;
const LINE_END_R = /[\n\r\u2028\u2029]|$/g;

/** End of the sticky pattern's match at `from`, or -1. */
const matchEnd = (pattern: RegExp, source: string, from: number): number => {
  pattern.lastIndex = from;

  return pattern.test(source) ? pattern.lastIndex : -1;
};

/**
 * Matches text between two identical delimiters, such as `**bold**`. The links,
 * tags and code spans met on the way are skipped as a whole, as long as a
 * closing delimiter follows them.
 *
 * @param delimiterLength - Number of times the first character is repeated.
 */
export const matchInlineFormat = (
  source: string,
  delimiterLength: 1 | 2
): RegExpMatchArray | null => {
  const code = source.charCodeAt(0);

  if (
    isWhitespace(source.charCodeAt(delimiterLength)) ||
    (delimiterLength === 2 && source.charCodeAt(1) !== code)
  )
    return null;

  const delimiter = source.slice(0, delimiterLength);
  const lastClosing = source.lastIndexOf(delimiter);

  if (lastClosing <= delimiterLength) return null;

  // `*` and `_` only close at the end of a run
  const closesAtRunEnd = code === 42 || code === 95;
  let position: number = delimiterLength;

  // A construct that cannot be skipped rules out the following ones too: on the
  // line when it is not closed, everywhere when it ends after `lastClosing`
  let linksFrom = 0;
  let tagsFrom = 0;
  let codeFrom = 0;

  if (!canScanAhead()) linksFrom = tagsFrom = codeFrom = source.length;

  const getNextAttempt = (end: number): number => {
    if (end !== -1) return source.length;

    LINE_END_R.lastIndex = position;
    LINE_END_R.test(source);
    countScan(LINE_END_R.lastIndex - position);

    return LINE_END_R.lastIndex;
  };

  while (position <= lastClosing) {
    position = matchEnd(PLAIN_FORMAT_R, source, position);

    const current = source.charCodeAt(position);
    let next = position + 1;

    if (current === code) {
      if (
        position > delimiterLength &&
        source.startsWith(delimiter, position) &&
        (!closesAtRunEnd ||
          source.charCodeAt(position + delimiterLength) !== code)
      ) {
        return toCapture(
          source.slice(0, position + delimiterLength),
          delimiter,
          source.slice(delimiterLength, position)
        );
      }
    } else if (current === BACKSLASH) {
      if (position + 2 <= lastClosing && /\S/.test(source[position + 1]!)) {
        next = position + 2;
      }
    } else if (current === 91 /* [ */ && position >= linksFrom) {
      const end = matchEnd(SKIPPED_LINK_R, source, position);

      if (end !== -1 && end <= lastClosing) next = end;
      else linksFrom = getNextAttempt(end);
    } else if (current === 60 /* < */ && position >= tagsFrom) {
      const end = matchEnd(SKIPPED_TAG_R, source, position);

      if (end !== -1 && end <= lastClosing) {
        const nextEnd = matchEnd(SKIPPED_NEXT_TAG_R, source, end);

        next = nextEnd !== -1 && nextEnd <= lastClosing ? nextEnd : end;
      } else tagsFrom = getNextAttempt(end);
    } else if (current === BACKTICK && position >= codeFrom) {
      const end = matchEnd(SKIPPED_CODE_R, source, position);

      if (end !== -1 && end <= lastClosing) next = end;
      else codeFrom = getNextAttempt(end);
    }

    position = next;
  }

  return null;
};

// ============================================================================
// CODE SPANS
// ============================================================================

/**
 * Backticks the last failed code span leaves to the text. Reading them one at a
 * time would count the same run again for each of them.
 */
let unmatchedBacktickCount = 1;

export const getUnmatchedBacktickCount = (): number => unmatchedBacktickCount;

/**
 * Matches a code span, closed by as many backticks as it was opened with. When
 * no run is long enough, the first ones of the opening belong to the content.
 */
export const matchInlineCode = (source: string): RegExpMatchArray | null => {
  if (source.charCodeAt(1) !== BACKTICK) {
    const end = source.indexOf('`', 1);

    // One backtick on each side, as nearly always
    if (end !== -1 && source.charCodeAt(end - 1) !== BACKSLASH) {
      return toCapture(source.slice(0, end + 1), '`', source.slice(1, end));
    }
  }

  const openingEnd = skipRun(source, BACKTICK, 1);
  let longestRun = 0;

  for (
    let start = source.indexOf('`', openingEnd);
    start !== -1 && longestRun < openingEnd;
  ) {
    const end = skipRun(source, BACKTICK, start);

    longestRun = Math.max(longestRun, end - start);
    start = source.indexOf('`', end);
  }

  const length = Math.min(openingEnd, longestRun);

  // Nothing left between the opening and the closing delimiters
  if (length * 2 <= openingEnd) {
    unmatchedBacktickCount = openingEnd - 2 * length + (length ? 1 : 0);

    return null;
  }

  let closing = -1;

  for (let start = source.indexOf('`', openingEnd); start !== -1;) {
    const end = skipRun(source, BACKTICK, start);
    const isEscaped = source.charCodeAt(start - 1) === BACKSLASH;

    if (end - start - (isEscaped ? 1 : 0) >= length) {
      closing = isEscaped ? start + 1 : start;
      break;
    }

    // Closes the span only when nothing else does
    if (end - start >= length) closing = start;

    start = source.indexOf('`', end);
  }

  return toCapture(
    source.slice(0, closing + length),
    source.slice(0, length),
    source.slice(length, closing)
  );
};

// ============================================================================
// HEADINGS
// ============================================================================

const BLANK_LINES_R = /(?:\n *)*/y;

/** Matches an ATX heading, without the `#` closing it. */
export const matchHeading = (
  source: string,
  isSpaceRequired: boolean
): RegExpMatchArray | null => {
  const openingStart = skipRun(source, SPACE, 0);
  const openingEnd = Math.min(
    skipRun(source, HASH, openingStart),
    openingStart + 6
  );
  let level = openingEnd - openingStart;

  if (!level) return null;

  const newlineIndex = source.indexOf('\n', openingEnd);
  const lineEnd = newlineIndex === -1 ? source.length : newlineIndex;
  let start = skipRun(source, SPACE, openingEnd);

  // A heading has a content, be it its last space or `#`
  if (start === lineEnd) {
    start--;

    if (start < openingEnd) level--;
  }

  if (!level || (isSpaceRequired && start <= openingEnd)) return null;

  let closingStart = lineEnd;

  while (
    closingStart > start + 1 &&
    source.charCodeAt(closingStart - 1) === HASH
  )
    closingStart--;

  let contentEnd = closingStart;

  while (contentEnd > start + 1 && source.charCodeAt(contentEnd - 1) === SPACE)
    contentEnd--;

  if (contentEnd === closingStart) contentEnd = lineEnd;

  const blankEnd = matchEnd(BLANK_LINES_R, source, lineEnd);
  const end =
    blankEnd === source.length
      ? blankEnd
      : source.lastIndexOf('\n', blankEnd) + 1;

  return toCapture(
    source.slice(0, end),
    source.slice(openingStart, openingStart + level),
    source.slice(start, contentEnd)
  );
};

// ============================================================================
// FENCED CODE
// ============================================================================

const WHITESPACE_R = /\s/;

/**
 * Matches a fenced code block: its fence, language, attributes and code. Left
 * open, it runs to the end of the source.
 */
export const matchFencedCode = (source: string): RegExpMatchArray | null => {
  const newlineIndex = source.indexOf('\n');

  if (newlineIndex === -1) return null;

  const fenceStart = Math.min(skipRun(source, SPACE, 0), 3);
  const fenceCode = source.charCodeAt(fenceStart);

  if (fenceCode !== BACKTICK && fenceCode !== TILDE) return null;

  const fenceEnd = skipRun(source, fenceCode, fenceStart);

  if (fenceEnd - fenceStart < 3) return null;

  const fence = source.slice(fenceStart, fenceEnd);
  const info = source.slice(skipRun(source, SPACE, fenceEnd), newlineIndex);
  const languageEnd = info ? info.search(WHITESPACE_R) : -1;
  let language = info;
  let attributes = '';

  if (languageEnd !== -1) {
    language = info.slice(0, languageEnd);
    attributes = info.slice(skipRun(info, SPACE, languageEnd));
  }

  // The newline before the code may also be the one before the closing fence
  const closing = source.indexOf(`\n${fence}`, newlineIndex);
  const codeEnd = closing === -1 ? source.length : closing + 1;
  let end = codeEnd;

  if (closing !== -1) {
    end += fenceEnd - fenceStart;
    if (source.charCodeAt(end) === NEWLINE) end++;
  }

  return toCapture(
    source.slice(0, end),
    fence,
    language || undefined,
    attributes,
    source.slice(newlineIndex + 1, codeEnd)
  );
};

/** End of the blank lines a source opens with, past their last newline. */
export const skipBlankLines = (source: string): number => {
  let end = 1;

  for (let position = 1; position < source.length; position++) {
    const code = source.charCodeAt(position);

    if (code === NEWLINE) end = position + 1;
    else if (code !== SPACE) break;
  }

  return end;
};

const BLOCKQUOTE_OPENING_R = /^\s*>/;

/** Matches a blockquote, up to the next blank line. */
export const matchBlockquote = (source: string): RegExpMatchArray | null => {
  if (!BLOCKQUOTE_OPENING_R.test(source)) return null;

  const end = source.indexOf('\n\n', source.indexOf('>'));

  return toCapture(end === -1 ? source : source.slice(0, end));
};

// ============================================================================
// TABLES
// ============================================================================

/** Matches a table: its header, its separator and its rows. */
export const matchTable = (source: string): RegExpMatchArray | null => {
  const headerEnd = source.indexOf('\n');

  if (headerEnd === -1 || source.charCodeAt(0) !== PIPE) return null;

  TABLE_SEPARATOR_R.lastIndex = headerEnd + 1;

  const separator = TABLE_SEPARATOR_R.exec(source);
  const rowsStart = headerEnd + 1 + (separator ? separator[0].length : 0);
  let rowsEnd = rowsStart;

  // A row is a line holding a pipe
  while (separator) {
    const pipe = source.indexOf('|', rowsEnd);
    const newlineIndex = source.indexOf('\n', rowsEnd);

    if (pipe === -1 || newlineIndex < pipe) break;

    rowsEnd = newlineIndex + 1;
  }

  return toCapture(
    source.slice(
      0,
      source.charCodeAt(rowsEnd) === NEWLINE ? rowsEnd + 1 : rowsEnd
    ),
    source.slice(0, headerEnd),
    separator?.[1],
    source.slice(rowsStart, rowsEnd)
  );
};

// ============================================================================
// LISTS
// ============================================================================

/** Position following a bullet (`-` or `1.`) and its space, or -1. */
const skipBullet = (
  source: string,
  from: number,
  isOrdered: boolean
): number => {
  let end = from;

  if (isOrdered) {
    while (isDigit(source.charCodeAt(end))) end++;

    if (end === from || source.charCodeAt(end) !== 46 /* . */) return -1;
  } else {
    const code = source.charCodeAt(from);

    if (code !== 42 /* * */ && code !== 43 /* + */ && code !== 45 /* - */)
      return -1;
  }

  return source.charCodeAt(end + 1) === SPACE ? end + 2 : -1;
};

const isDigit = (code: number): boolean => code >= 48 && code <= 57;

/**
 * Matches a list: the whole of it, its indentation and its first bullet. It ends
 * before a blank line followed by anything but an indented line or another item.
 */
export const matchList = (
  source: string,
  isOrdered: boolean
): RegExpMatchArray | null => {
  const indentation = skipRun(source, SPACE, 0);
  const openingEnd = skipBullet(source, indentation, isOrdered);

  if (openingEnd === -1 || openingEnd === source.length) return null;

  let contentEnd = -1;
  let position = openingEnd;

  while (position < source.length) {
    const newlineIndex = source.indexOf('\n', position);

    position = newlineIndex === -1 ? source.length : newlineIndex + 1;

    const code = source.charCodeAt(position);

    if (code === NEWLINE) {
      const blankEnd = skipRun(source, NEWLINE, position);
      const isSingle = blankEnd === position + 1;
      const isContinued = isSingle && source.charCodeAt(blankEnd) === SPACE;

      if (isSingle && !isContinued && !indentation) {
        const bulletEnd = skipBullet(source, blankEnd, isOrdered);

        if (bulletEnd !== -1 && skipBullet(source, bulletEnd, isOrdered) === -1)
          continue;
      }

      if (!isContinued) {
        position = blankEnd;
        break;
      }
    }

    // A last line of spaces belongs to the list
    if (code <= SPACE || code > 127) {
      if (contentEnd === -1) contentEnd = source.trimEnd().length;
      if (position >= contentEnd) position = source.length;
    }
  }

  return toCapture(
    source.slice(0, position),
    source.slice(0, indentation),
    source.slice(indentation, openingEnd - 1)
  );
};

/** Item of a list, with the length of its indentation, bullet and spaces. */
export type ListItemSource = { source: string; prefixLength: number };

/** Splits a list into its items, each one opening with a bullet. */
export const splitListItems = (
  source: string,
  isOrdered: boolean
): ListItemSource[] => {
  const items: ListItemSource[] = [];
  let start = 0;

  while (start < source.length) {
    const indentation = skipRun(source, SPACE, start) - start;
    const bulletEnd = skipBullet(source, start + indentation, isOrdered);

    if (bulletEnd === -1) break;

    let end = bulletEnd;

    // The item runs until a bullet with the same indentation
    do {
      const newlineIndex = source.indexOf('\n', end);

      end = newlineIndex === -1 ? source.length : newlineIndex + 1;
    } while (
      end < source.length &&
      (skipBullet(source, end + indentation, isOrdered) === -1 ||
        skipRun(source, SPACE, end) - end !== indentation)
    );

    items.push({
      source: source.slice(start, end),
      prefixLength: skipRun(source, SPACE, bulletEnd) - start,
    });
    start = end;
  }

  return items;
};

// ============================================================================
// LINKS
// ============================================================================

/** The native search of a substring reads that many characters at once. */
const SUBSTRING_SEARCH_SPEED = 16;

/** Longest label, as in CommonMark, with its brackets and its marker. */
const MAX_LABEL_LENGTH = 1002;

/** Source whose label was last searched: several syntaxes share its end. */
let labelSource = '';
let labelEnd = -1;

/** Position of the bracket closing the label a source opens with, or -1. */
const findLabelEnd = (source: string): number => {
  if (source !== labelSource) {
    labelSource = source;
    labelEnd = (
      source.length > MAX_LABEL_LENGTH
        ? source.slice(0, MAX_LABEL_LENGTH)
        : source
    ).indexOf(']');
  }

  return labelEnd;
};

/**
 * Matches a syntax opening with a label: `[label]: …`, `[^label]`…
 *
 * @param marker - Character before the label (`^`), or following it (`:`).
 */
export const matchLabel = (
  source: string,
  marker: '^' | ':',
  pattern: RegExp
): RegExpMatchArray | null =>
  source[marker === '^' ? 1 : findLabelEnd(source) + 1] === marker &&
  findLabelEnd(source) !== -1
    ? pattern.exec(source)
    : null;

/**
 * Matches a reference (`[text][label]`) with its pattern, unless an inline link
 * follows it.
 */
export const matchReference = (
  source: string,
  pattern: RegExp
): RegExpMatchArray | null => {
  if (!canScanAhead()) return null;

  const next = source[findLabelEnd(source) + 1];

  if (next !== '[' && next !== ' ') return null;

  const match = pattern.exec(source);

  if (!match || source.indexOf('](') !== -1) return null;

  countScan(source.length / SUBSTRING_SEARCH_SPEED);

  return match;
};

/** Matches `<!-- a comment -->`. */
export const matchComment = (source: string): RegExpMatchArray | null => {
  if (!source.startsWith('<!--') || !canScanAhead()) return null;

  const end = source.indexOf('-->', 4);

  return end === -1 ? failScan(source) : toCapture(source.slice(0, end + 3));
};

const AUTOLINK_END_R = /[ >]/g;
const AUTOLINK_SCHEME_R = /[:@/]/;

/** Matches `<https://…>` and `<me@example.com>`. */
export const matchAutolink = (source: string): RegExpMatchArray | null => {
  if (!canScanAhead()) return null;

  AUTOLINK_END_R.lastIndex = 1;

  const end = AUTOLINK_END_R.exec(source);

  if (!end) return failScan(source);
  if (end[0] !== '>') return null;

  const target = source.slice(1, end.index);

  return AUTOLINK_SCHEME_R.test(target.slice(1, -1))
    ? toCapture(source.slice(0, end.index + 1), target)
    : null;
};

/** Most links: nothing nested, escaped or quoted. */
const PLAIN_LINK_R = /^\[(?!\^)([^[\]]*)\]\(([^\s()<>\\]*)\)/;

/** Matches `[text](target)`. */
export const matchPlainLink = (source: string): RegExpMatchArray | null =>
  PLAIN_LINK_R.exec(source);

/** Matches `[text](target "title")`. */
export const matchLink = (source: string): RegExpMatchArray | null => {
  if (!canScanAhead()) return null;

  const text = LINK_TEXT_R.exec(source);

  if (!text) return null;

  const targetStart = text[0].length;

  const contentStart = source.slice(targetStart).search(/\S|$/) + targetStart;

  LINK_TARGET_R.lastIndex = contentStart;

  let target = LINK_TARGET_R.exec(source);

  // Without a target, the space belongs to what precedes the title
  if (!target && contentStart > targetStart) {
    LINK_TARGET_R.lastIndex = contentStart - 1;
    target = LINK_TARGET_R.exec(source);
  }

  return target
    ? toCapture(
        source.slice(0, target.index + target[0].length),
        text[1],
        target[1],
        target[2]
      )
    : failScan(source);
};

const IMAGE_OPENING_R = /\]\( */g;
const IMAGE_TARGET_STOP_R = /[() ]/g;
const IMAGE_TITLE_STOP_R = /[)"]/g;

/** Position of the first character of the global pattern from `from`. */
const findNext = (pattern: RegExp, source: string, from: number): number => {
  pattern.lastIndex = from;

  const match = pattern.exec(source);

  return match ? match.index : source.length;
};

/** Matches `![alt](target "title")`. */
export const matchImage = (source: string): RegExpMatchArray | null => {
  if (source.charCodeAt(1) !== 91 /* [ */ || !canScanAhead()) return null;

  const lineEnd = source.search(LINE_END_R);

  IMAGE_OPENING_R.lastIndex = 2;

  for (
    let opening = IMAGE_OPENING_R.exec(source);
    opening && opening.index < lineEnd;
    opening = IMAGE_OPENING_R.exec(source)
  ) {
    const targetStart = opening.index + opening[0].length;
    let targetEnd = targetStart;

    // Parentheses belong to the target when they are closed
    for (;;) {
      targetEnd = findNext(IMAGE_TARGET_STOP_R, source, targetEnd);

      if (source.charCodeAt(targetEnd) !== 40 /* ( */) break;

      const groupEnd = source.indexOf(')', targetEnd);

      if (groupEnd === -1) return failScan(source);

      targetEnd = groupEnd + 1;
    }

    let titleStart = skipRun(source, SPACE, targetEnd);

    if (source.charCodeAt(titleStart) === 34 /* " */) titleStart++;

    const titleEnd = findNext(IMAGE_TITLE_STOP_R, source, titleStart);
    const end =
      source.charCodeAt(titleEnd) === 34 /* " */ ? titleEnd + 1 : titleEnd;

    if (source.charCodeAt(end) === 41 /* ) */) {
      return toCapture(
        source.slice(0, end + 1),
        source.slice(2, opening.index),
        source.slice(targetStart, targetEnd),
        source.slice(titleStart, titleEnd)
      );
    }

    IMAGE_OPENING_R.lastIndex = opening.index + 2;
  }

  return failScan(source);
};

// ============================================================================
// ATTRIBUTES
// ============================================================================

const ATTRIBUTE_NAME_R = /[-A-Z0-9_:]+/gi;
const ATTRIBUTE_EQUAL_R = /\s*=\s*/y;

/**
 * Value of an attribute by opening delimiter. Each character can be read in only
 * one way: an overlap between the escape and the plain-character branches
 * backtracks exponentially. The second branch accepts an escaped delimiter as
 * the closing one when there is no other.
 */
const ATTRIBUTE_VALUES: Record<string, [closing: string, pattern: RegExp]> = {
  '"': ['"', /"(?:(?:\\[\s\S]|[^"\\])*(?=")|[\s\S]*\\)"/y],
  "'": ["'", /'(?:(?:\\[\s\S]|[^'\\])*(?=')|[\s\S]*\\)'/y],
  '{': ['}', /\{(?:(?:\\[\s\S]|\{[^}]*\}|[^}{\\])*(?=\})|[\s\S]*)\}/y],
  '[': [']', /\[[^\]]*\]/y],
};

/** Position of the value following the `=` of an attribute, or -1. */
const matchAttributeEqual = (source: string, from: number): number =>
  source.charCodeAt(from) === 61 /* = */ &&
  ATTRIBUTE_VALUES[source.charAt(from + 1)]
    ? from + 1
    : matchEnd(ATTRIBUTE_EQUAL_R, source, from);

/**
 * Splits the attributes of an element. Values may be quoted, `{…}` expressions,
 * or unquoted `[…]` arrays (`codeFormat=["typescript", "esm"]`).
 */
export const splitAttributes = (source: string): string[] => {
  const attributes: string[] = [];
  /** Without an escape nor a nested brace, the next delimiter closes a value. */
  const isPlain = source.indexOf('\\') === -1;
  /** Delimiters missing from the rest of the source. */
  let unclosed = '';

  ATTRIBUTE_NAME_R.lastIndex = 0;

  for (
    let name = ATTRIBUTE_NAME_R.exec(source);
    name;
    name = ATTRIBUTE_NAME_R.exec(source)
  ) {
    const nameEnd = ATTRIBUTE_NAME_R.lastIndex;
    const valueStart = matchAttributeEqual(source, nameEnd);
    const value = ATTRIBUTE_VALUES[source.charAt(valueStart)];
    let end = -1;

    // A value that is never closed is not read, nor are the next ones like it
    if (value && !unclosed.includes(value[0])) {
      end = source.indexOf(value[0], valueStart + 1);

      if (end === -1) unclosed += value[0];
    }

    if (value && end !== -1) {
      const brace = value[0] === '}' ? source.indexOf('{', valueStart + 1) : -1;

      end =
        isPlain && (brace === -1 || brace > end)
          ? end + 1
          : matchEnd(value[1], source, valueStart);
    }

    const attributeEnd = end === -1 ? nameEnd : end;

    attributes.push(source.slice(name.index, attributeEnd));
    ATTRIBUTE_NAME_R.lastIndex = attributeEnd;
  }

  return attributes;
};
