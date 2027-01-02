import {
  ATTRIBUTES_TO_SANITIZE,
  CAPTURE_LETTER_AFTER_HYPHEN,
  CR_NEWLINE_R,
  FENCE_DELIMITER_R,
  FORMFEED_R,
  HTML_CUSTOM_ATTR_R,
  INTERPOLATION_R,
  TAB_R,
  TABLE_ALIGN_R,
  TABLE_TRIM_PIPES,
  UNESCAPE_R,
} from './constants';
import type { NestedParser, ParserResult, ParseState } from './types';

// ============================================================================
// STRING UTILITIES
// ============================================================================

/**
 * Trim trailing whitespace from a string.
 */
export const trimEnd = (str: string): string => {
  let end = str.length;

  while (end > 0 && str.charCodeAt(end - 1) <= 32) end--;

  return end === str.length ? str : str.slice(0, end);
};

/** Ends the source with a single blank line, which closes its last block. */
export const endWithBlankLine = (source: string): string =>
  source.charCodeAt(source.length - 1) === 10 &&
  source.charCodeAt(source.length - 2) === 10 &&
  source.charCodeAt(source.length - 3) > 32
    ? source
    : `${trimEnd(source)}\n\n`;

/** Leaves one newline of those ending the source, if any. */
export const endWithNewline = (source: string): string => {
  let end = source.length;

  while (end > 1 && source.charCodeAt(end - 2) === 10) end--;

  return end < source.length && source.charCodeAt(source.length - 1) === 10
    ? source.slice(0, end)
    : source;
};

/** Whether the source holds anything but spaces, tabs and line breaks. */
export const hasContent = (source: string): boolean => {
  for (let index = 0; index < source.length; index++) {
    const code = source.charCodeAt(index);

    if (code !== 32 && code !== 9 && code !== 10 && code !== 13) return true;
  }

  return false;
};

/**
 * Remove symmetrical leading and trailing quotes.
 */
export const unquote = (str: string): string => {
  const first = str[0];

  if (
    (first === '"' || first === "'") &&
    str.length >= 2 &&
    str[str.length - 1] === first
  ) {
    return str.slice(1, -1);
  }

  return str;
};

/**
 * Unescape backslash-escaped characters.
 */
export const unescapeString = <T extends string | undefined>(rawString: T): T =>
  (rawString && rawString.indexOf('\\') !== -1
    ? rawString.replace(UNESCAPE_R, '$1')
    : rawString) as T;

/**
 * Join class names, filtering out falsy values.
 */
export const cx = (...args: any[]): string => args.filter(Boolean).join(' ');

/** Whether the object itself has the property, rather than its prototype. */
export const hasOwn = (source: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(source, key);

/** Reads a property of the object itself: a path may name `constructor`. */
const getOwn = (source: any, key: string): any =>
  source !== undefined && source !== null && hasOwn(source, key)
    ? source[key]
    : undefined;

/**
 * Get a nested property from an object using dot notation.
 */
export const get = (src: any, path: string, fb?: any): any => {
  // The overwhelming majority of paths are a single segment (a tag name), and
  // splitting those allocated two arrays per lookup.
  if (path.indexOf('.') === -1) return getOwn(src, path) ?? fb;

  return path.split('.').reduce(getOwn, src) ?? fb;
};

// ============================================================================
// SLUGIFY
// ============================================================================

/**
 * Convert a string to a URL-safe slug.
 * Based on https://stackoverflow.com/a/18123682/1141611
 */
const SLUGIFY_REPLACEMENTS: [pattern: RegExp, replacement: string][] = [
  [/[ÀÁÂÃÄÅàáâãäåæÆ]/g, 'a'],
  [/[çÇ]/g, 'c'],
  [/[ðÐ]/g, 'd'],
  [/[ÈÉÊËéèêë]/g, 'e'],
  [/[ÏïÎîÍíÌì]/g, 'i'],
  [/[Ññ]/g, 'n'],
  [/[øØœŒÕõÔôÓóÒò]/g, 'o'],
  [/[ÜüÛûÚúÙù]/g, 'u'],
  [/[ŸÿÝý]/g, 'y'],
];

let slugifyStripPattern: RegExp | undefined;

/**
 * Characters dropped from a slug. Built on first use instead of written as a
 * literal: the Lynx engine has no Unicode property escapes and rejects the
 * whole bundle over one. There, only the ASCII punctuation is dropped.
 */
const getSlugifyStripPattern = (): RegExp => {
  if (!slugifyStripPattern) {
    try {
      slugifyStripPattern = new RegExp('[^\\p{L}\\p{N}\\p{M} -]', 'gu');
    } catch {
      slugifyStripPattern = /[^\w\u0080-\uffff -]|_/g;
    }
  }

  return slugifyStripPattern;
};

/** Slugs of the non-ASCII characters already met. */
const characterSlugs = new Map<string, string>();
const MAX_CHARACTER_SLUGS = 1000;

const slugifyCharacter = (character: string): string => {
  let slug = characterSlugs.get(character);

  if (slug === undefined) {
    slug = SLUGIFY_REPLACEMENTS.reduce(
      (text, [pattern, replacement]) => text.replace(pattern, replacement),
      character
    ).replace(getSlugifyStripPattern(), '');

    if (characterSlugs.size < MAX_CHARACTER_SLUGS) {
      characterSlugs.set(character, slug);
    }
  }

  return slug;
};

/** Turns a heading into an identifier: `Hello, World` gives `hello-world`. */
export const slugify = (text: string): string => {
  let slug = '';
  let wordStart = 0;

  for (let position = 0; position < text.length; position++) {
    const code = text.charCodeAt(position);
    const letter = code | 32;

    if (
      (letter > 96 && letter < 123) ||
      (code > 47 && code < 58) ||
      code === 45 /* - */
    )
      continue;

    slug += text.slice(wordStart, position);

    if (code === 32) slug += '-';
    else if (code > 127) {
      const character = String.fromCodePoint(text.codePointAt(position)!);

      slug += slugifyCharacter(character);
      position += character.length - 1;
    }

    wordStart = position + 1;
  }

  return (slug + text.slice(wordStart)).toLowerCase();
};

// ============================================================================
// SANITIZER
// ============================================================================

const SANITIZE_R = /(javascript|vbscript|data(?!:image)):/i;
/**
 * URLs safe without decoding them, which is most of the work: `SANITIZE_R` only
 * matches before a colon, so one is needed besides the one of a safe scheme, or
 * a percent escape that decodes to it.
 */
const SAFE_URL_R = /^(?:(?:https?|mailto|tel):)?[^:%]*$/i;
const SANITIZE_STRIP_R = /[^A-Za-z0-9/:]/g;

/**
 * Sanitize URLs to prevent XSS attacks.
 * Returns null if the URL is unsafe.
 */
export const sanitizer = (input: string): string | null => {
  if (SAFE_URL_R.test(input)) return input;

  try {
    const decoded = decodeURIComponent(input).replace(SANITIZE_STRIP_R, '');

    if (SANITIZE_R.test(decoded)) {
      console.warn(
        'Input contains an unsafe JavaScript/VBScript/data expression, it will not be rendered.',
        decoded
      );

      return null;
    }
  } catch {
    console.warn(
      'Input could not be decoded due to malformed syntax or characters, it will not be rendered.',
      input
    );

    // decodeURIComponent sometimes throws a URIError
    return null;
  }

  return input;
};

// ============================================================================
// WHITESPACE NORMALIZATION
// ============================================================================

/**
 * Normalize whitespace in source string.
 */
export const normalizeWhitespace = (source: string): string => {
  // Three `indexOf` probes beat one character-class regex here by a wide margin:
  // each is a native memchr over the source, and none of them normally match.
  // Each probe guards its own replacement too, so a source carrying only tabs —
  // the usual case — never rewrites for the other two, and every replacement is
  // a constant string instead of a callback the engine has to re-enter.
  let normalized = source;

  if (normalized.indexOf('\t') !== -1) {
    normalized = normalized.replace(TAB_R, '    ');
  }
  if (normalized.indexOf('\r') !== -1) {
    normalized = normalized.replace(CR_NEWLINE_R, '\n');
  }
  if (normalized.indexOf('\f') !== -1) {
    normalized = normalized.replace(FORMFEED_R, '');
  }

  return normalized;
};

/**
 * Safely remove a uniform leading indentation from lines, but do NOT touch
 * the content inside fenced code blocks (``` or ~~~) beyond that amount.
 *
 * Code lines lose exactly what their opening fence line lost, so the fence and
 * its code stay aligned through every nesting level (`<Tabs>` > `<Tab>`): each
 * level strips its own structural indentation once. A fence written at column 0
 * inside an indented element keeps its code verbatim.
 */
export const trimLeadingWhitespaceOutsideFences = (
  text: string,
  whitespace: string
): string => {
  if (!whitespace) return text;

  const lines = text.split('\n');

  /** Marker of the fence currently open and the prefix removed from it. */
  let openFence: { marker: string; strippedPrefix: string } | null = null;

  const removePrefix = (line: string, prefix: string): string =>
    prefix && line.startsWith(prefix) ? line.slice(prefix.length) : line;

  // Outside fences, strip the base structural indentation from every line.
  // Lines that don't start with the whitespace prefix are left as-is.
  const result = lines
    .map((line) => {
      const fenceMatch = line.match(FENCE_DELIMITER_R);

      if (!openFence) {
        if (fenceMatch) {
          openFence = {
            marker: fenceMatch[2]!,
            strippedPrefix: line.startsWith(whitespace) ? whitespace : '',
          };
        }
        return removePrefix(line, whitespace);
      }

      const isClosingFence = fenceMatch?.[2]?.startsWith(openFence.marker);
      const { strippedPrefix } = openFence;

      if (isClosingFence) openFence = null;

      return removePrefix(line, strippedPrefix);
    })
    .join('\n');

  return result;
};

/**
 * Normalize HTML attribute key to JSX prop name.
 */
export const normalizeAttributeKey = (key: string): string => {
  const hyphenIndex = key.indexOf('-');

  if (hyphenIndex !== -1 && key.match(HTML_CUSTOM_ATTR_R) === null) {
    key = key.replace(CAPTURE_LETTER_AFTER_HYPHEN, (_, letter = '') =>
      letter.toUpperCase()
    );
  }

  return key;
};

type StyleTuple = [key: string, value: string];

/**
 * One CSS declaration: everything up to a `;` that is neither quoted nor inside
 * `url(…)`. An unclosed quote or `url(` runs to the end.
 */
const STYLE_DECLARATION_R =
  /(?:url\((?:[^)]*\)|[^)]*$)|"(?:[^"]*"|[^"]*$)|'(?:[^']*'|[^']*$)|[^;])+/g;

/**
 * Parse a CSS style string into an array of [key, value] tuples.
 */
export const parseStyleAttribute = (styleString: string): StyleTuple[] => {
  const styles: StyleTuple[] = [];

  for (const declaration of styleString.match(STYLE_DECLARATION_R) ?? []) {
    const colonIndex = declaration.indexOf(':');
    const key = declaration.slice(0, Math.max(colonIndex, 0)).trim();

    if (key) styles.push([key, declaration.slice(colonIndex + 1).trim()]);
  }

  return styles;
};

/**
 * Convert an attribute value to a Node prop value.
 */
export const attributeValueToNodePropValue = (
  tag: string,
  key: string,
  value: string,
  sanitizeUrlFn: (
    value: string,
    tag: string,
    attribute: string
  ) => string | null
): any => {
  if (key === 'style') {
    return parseStyleAttribute(value).reduce(
      (styles, [styleKey, styleValue]) => {
        const camelCasedKey = styleKey.replace(/(-[a-z])/g, (substr) =>
          substr[1]!.toUpperCase()
        );

        // A percentage is no URL escape, and CSS decodes none
        (styles as Record<string, any>)[camelCasedKey] =
          styleValue.indexOf('%') !== -1 && styleValue.indexOf(':') === -1
            ? styleValue
            : sanitizeUrlFn(styleValue, tag, styleKey);

        return styles;
      },
      {} as Record<string, any>
    );
  } else if (ATTRIBUTES_TO_SANITIZE.includes(key.toLowerCase())) {
    return sanitizeUrlFn(unescapeString(value), tag, key);
  } else if (
    value.charCodeAt(0) === 123 /* { */ &&
    INTERPOLATION_R.test(value)
  ) {
    value = unescapeString(value.slice(1, value.length - 1));
  }

  if (value === 'true') {
    return true;
  } else if (value === 'false') {
    return false;
  }

  return value;
};

// ============================================================================
// TABLE PARSING
// ============================================================================

/**
 * Parse table alignment from a separator row.
 */
export const parseTableAlignCapture = (
  alignCapture: string
): 'left' | 'right' | 'center' => {
  // Both alignments need a colon, and the pattern backtracks across the whole
  // padding of an aligned table before failing
  const match =
    alignCapture.indexOf(':') === -1 ? null : TABLE_ALIGN_R.exec(alignCapture);

  if (!match) return 'left';

  return match[1] ? 'center' : 'right';
};

/**
 * Parse table alignment row.
 */
export const parseTableAlign = (
  source: string
): ('left' | 'right' | 'center')[] => {
  if (source.indexOf(':') !== -1) {
    return source
      .replace(TABLE_TRIM_PIPES, '')
      .split('|')
      .map(parseTableAlignCapture);
  }

  // Without a colon, only the number of columns matters
  const row = source.trim();
  const alignments: 'left'[] = ['left'];

  for (
    let pipe = row.indexOf('|', 1);
    pipe !== -1 && pipe < row.length - 1;
    pipe = row.indexOf('|', pipe + 1)
  )
    alignments.push('left');

  return alignments;
};

/**
 * Parse a single table row.
 */
export const parseTableRow = (
  source: string,
  parse: NestedParser,
  state: ParseState,
  tableOutput: boolean
): ParserResult[][] => {
  const prevInTable = state.inTable;
  state.inTable = true;

  let rStart = 0;
  let rEnd = source.length;

  while (rStart < rEnd) {
    const c = source.charCodeAt(rStart);
    if (c === 32 || c === 9) rStart++;
    else break;
  }
  while (rEnd > rStart) {
    const c = source.charCodeAt(rEnd - 1);
    if (c === 32 || c === 9) rEnd--;
    else break;
  }

  // Trim leading pipe if present
  if (rStart < rEnd && source.charCodeAt(rStart) === 124 /* | */) {
    rStart++;
  }
  // Trim trailing pipe if present (and not escaped)
  if (
    rEnd > rStart &&
    source.charCodeAt(rEnd - 1) === 124 /* | */ &&
    (rEnd - 2 < rStart || source.charCodeAt(rEnd - 2) !== 92) /* \ */
  ) {
    rEnd--;
  }

  if (!tableOutput) {
    const cell = parse(source.slice(rStart, rEnd), state);
    state.inTable = prevInTable;
    return [cell];
  }

  const cells: ParserResult[][] = [];
  const len = source.length;
  let cellStart = rStart;
  let i = rStart;

  /**
   * Parse one cell, dropping the padding an aligned table pads it with.
   *
   * GFM strips a cell's surrounding whitespace, so trimming is both the correct
   * output and the cheap one: the padding of a column-aligned table is a large
   * share of its bytes, and every space handed to `parse` costs a rule dispatch,
   * a capture and a lookbehind update. `trim` is a native scan, and walking the
   * padding back from the delimiter in JavaScript instead costs half as much
   * again as the whole row scan.
   */
  const parseCell = (from: number, to: number): ParserResult[] => {
    const cell = source.slice(from, to).trim();
    return cell === '' ? [] : parse(cell, state);
  };

  // Cursors on the only three characters that can end a run of ordinary cell
  // text. Each moves forward only, so the row is swept three times in total by
  // `indexOf` — cheaper than re-entering the regex engine once per character
  // found, which is what an anchored run scanner costs on a wide row.
  let pipeAt = -1;
  let escapeAt = -1;
  let backtickAt = -1;

  while (i < rEnd) {
    if (pipeAt < i) {
      const at = source.indexOf('|', i);
      pipeAt = at === -1 ? len : at;
    }
    if (escapeAt < i) {
      const at = source.indexOf('\\', i);
      escapeAt = at === -1 ? len : at;
    }
    if (backtickAt < i) {
      const at = source.indexOf('`', i);
      backtickAt = at === -1 ? len : at;
    }

    i = Math.min(pipeAt, escapeAt, backtickAt);
    if (i >= rEnd) break;

    // Escape: \|
    if (i === escapeAt) {
      i += i + 1 < rEnd ? 2 : 1;
      continue;
    }
    // Code span: `...`
    if (i === backtickAt) {
      let backticks = 0;
      while (i < rEnd && source.charCodeAt(i) === 96) {
        backticks++;
        i++;
      }

      // Closed by a run of the same length, or else by the end of the row
      let closing = source.indexOf('`', i);
      i = rEnd;

      while (closing !== -1 && closing < rEnd) {
        let closingEnd = closing + 1;

        while (closingEnd < rEnd && source.charCodeAt(closingEnd) === 96)
          closingEnd++;

        if (closingEnd - closing === backticks) {
          i = closingEnd;
          break;
        }

        closing = source.indexOf('`', closingEnd);
      }
      continue;
    }
    // Cell delimiter: |
    cells.push(parseCell(cellStart, i));
    i++;
    cellStart = i;
  }

  cells.push(parseCell(cellStart, rEnd));

  state.inTable = prevInTable;
  return cells;
};

/**
 * Parse table cells (multiple rows).
 */
export const parseTableCells = (
  source: string,
  parse: NestedParser,
  state: ParseState
): ParserResult[][][] => {
  if (!source) return [];

  const result: ParserResult[][][] = [];
  let start = 0;
  const len = source.length;

  while (start < len) {
    let nextNewline = source.indexOf('\n', start);
    if (nextNewline === -1) nextNewline = len;
    const rowText = source.slice(start, nextNewline);
    start = nextNewline + 1;

    if (hasContent(rowText)) {
      result.push(parseTableRow(rowText, parse, state, true));
    }
  }

  return result;
};

// ============================================================================
// PARSING HELPERS
// ============================================================================

/**
 * Parse inline content (including links).
 */
export const parseInline = (
  parse: NestedParser,
  children: string,
  state: ParseState
): ParserResult[] => {
  const isCurrentlyInline = state.inline ?? false;
  const isCurrentlySimple = state.simple ?? false;
  state.inline = true;
  state.simple = true;
  const result = parse(children, state);
  state.inline = isCurrentlyInline;
  state.simple = isCurrentlySimple;

  return result;
};

/**
 * Parse simple inline content (no links).
 */
export const parseSimpleInline = (
  parse: NestedParser,
  children: string,
  state: ParseState
): ParserResult[] => {
  const isCurrentlyInline = state.inline ?? false;
  const isCurrentlySimple = state.simple ?? false;

  state.inline = false;
  state.simple = true;
  const result = parse(children, state);
  state.inline = isCurrentlyInline;
  state.simple = isCurrentlySimple;

  return result;
};

/**
 * Parse block content.
 */
export const parseBlock = (
  parse: NestedParser,
  children: string,
  state: ParseState = {}
): ParserResult[] => {
  const isCurrentlyInline = state.inline || false;
  state.inline = false;
  const result = parse(endWithBlankLine(children), state);
  state.inline = isCurrentlyInline;

  return result;
};

/**
 * A block-syntax probe: either a regex to test, or a predicate for the rules
 * whose regex was replaced by a linear scanner.
 */
export type BlockSyntaxProbe = RegExp | ((input: string) => boolean);

/** Whether any probe of the list recognizes the start of the input. */
export const some = (probes: BlockSyntaxProbe[], input: string): boolean =>
  probes.some((probe) =>
    typeof probe === 'function' ? probe(input) : probe.test(input)
  );
