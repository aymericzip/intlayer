import {
  RuleType,
  SCOPE_BLOCK,
  SCOPE_INLINE_WITH_LINKS,
  SCOPE_INLINE,
  SCOPE_BOTH,
  ATTRIBUTE_TO_NODE_PROP_MAP,
  NAMED_CODES_TO_UNICODE,
  DO_NOT_PROCESS_HTML_ELEMENTS,
  FORBIDDEN_ATTRIBUTE_R,
  ATTRIBUTE_NAME_START_R,
  BLOCKQUOTE_TRIM_LEFT_MULTILINE_R,
  BLOCKQUOTE_ALERT_R,
  BREAK_LINE_R,
  BREAK_THEMATIC_R,
  CODE_BLOCK_R,
  FOOTNOTE_R,
  FOOTNOTE_REFERENCE_R,
  FRONT_MATTER_R,
  GFM_TASK_R,
  HEADING_SETEXT_R,
  ENTITY_R,
  LINK_AUTOLINK_BARE_URL_R,
  PARAGRAPH_R,
  REFERENCE_IMAGE_OR_LINK,
  REFERENCE_IMAGE_R,
  REFERENCE_LINK_R,
  BLOCK_LINE_R,
  TRIM_STARTING_NEWLINES,
  HTML_LEFT_TRIM_AMOUNT_R,
  TEXT_ESCAPED_R,
  SHORTCODE_R,
} from './constants';
import {
  cleanProps,
  createDocument,
  createElement,
  getDocument,
  renderText,
  runInDocument,
  sanitizeUrl,
  slugifyText,
} from './document';
import {
  matchCustomComponent,
  matchHtmlBlockElement,
  matchSelfClosingElement,
  startsWithCompleteElement,
  startsWithCustomComponent,
  startsWithHtmlBlockElement,
  startsWithSelfClosingElement,
} from './elementScanner';
import { resetLimits } from './limits';
import { createState, parserFor } from './parser';
import { rendererFor } from './renderer';
import {
  toCapture,
  matchInlineFormat,
  getUnmatchedBacktickCount,
  matchInlineCode,
  matchHeading,
  matchFencedCode,
  matchList,
  splitListItems,
  matchLabel,
  matchReference,
  matchTable,
  matchComment,
  matchAutolink,
  matchBlockquote,
  matchLink,
  matchPlainLink,
  matchImage,
  splitAttributes,
} from './scanners';
import type {
  HeadingNode,
  MarkdownReferences,
  NestedParser,
  OrderedListNode,
  ParsedMarkdown,
  ParserResult,
  ParseState,
  Rule,
  TableNode,
  UnorderedListNode,
} from './types';
import {
  attributeValueToNodePropValue,
  type BlockSyntaxProbe,
  endWithBlankLine,
  endWithNewline,
  hasOwn,
  normalizeAttributeKey,
  parseBlock,
  parseInline,
  parseSimpleInline,
  parseTableAlign,
  parseTableCells,
  parseTableRow,
  some,
  trimEnd,
  trimLeadingWhitespaceOutsideFences,
  unescapeString,
  unquote,
} from './utils';

const MAX_SPREAD_CHILDREN = 1000;

/** Parses nothing out of the capture. */
const parseNothing = (type: string) => (): { type: string } => ({ type });

const isInlineState = (state: ParseState): boolean =>
  Boolean(state.inline || state.simple);

/** Renders the children of a node in an element. */
const renderIn =
  (tag: string): Rule<any>['_render'] =>
  (node, output, state) =>
    createElement(tag, { key: state.key }, output(node.children, state));

/**
 * Creates an element from its list of children, passed one by one unless there
 * are too many for a call: each argument takes room on the stack.
 */
const createParent = (
  tag: string,
  props: Record<string, any> | null,
  children: unknown[]
): unknown =>
  children.length > MAX_SPREAD_CHILDREN
    ? createElement(tag, props, children)
    : createElement(tag, props, ...children);

/** Renders a node without content as an empty element. */
const renderEmpty =
  (tag: string): Rule<any>['_render'] =>
  (_node, _output, state) =>
    createElement(tag, { key: state.key });

const renderLink = (
  state: ParseState,
  target: string,
  title: string | undefined,
  children: unknown
): unknown =>
  createElement(
    'a',
    cleanProps({
      key: state.key,
      href: sanitizeUrl(target, 'a', 'href'),
      title,
    }),
    children
  );

const renderImage = (
  state: ParseState,
  target: string,
  alt: string | undefined,
  title: string | undefined
): unknown =>
  createElement(
    'img',
    cleanProps({
      key: state.key,
      alt,
      title,
      src: sanitizeUrl(target, 'img', 'src'),
    })
  );

// ============================================================================
// ATTRIBUTES
// ============================================================================

/** Names of the attributes already met, whose number a source could inflate. */
const attributeNames = new Map<string, string | null>();
const MAX_ATTRIBUTE_NAMES = 500;

/** Normalized name of an attribute, or `null` when a source cannot set it. */
const getAttributeName = (attribute: string): string | null => {
  let name = attributeNames.get(attribute);

  if (name === undefined) {
    name = normalizeAttributeKey(attribute);
    if (FORBIDDEN_ATTRIBUTE_R.test(name)) name = null;

    if (attributeNames.size < MAX_ATTRIBUTE_NAMES) {
      attributeNames.set(attribute, name);
    }
  }

  return name;
};

const getPropName = (attribute: string): string =>
  hasOwn(ATTRIBUTE_TO_NODE_PROP_MAP, attribute)
    ? ATTRIBUTE_TO_NODE_PROP_MAP[attribute]!
    : attribute;

/** Parses the attributes of an element, or of a fenced code block. */
const parseAttributes = (
  tag: string,
  source: string
): Record<string, any> | null => {
  const attributes = source && splitAttributes(source);

  if (!attributes || !attributes.length) return null;

  const { ctx, options } = getDocument();
  const props: Record<string, any> = {};

  for (const attribute of attributes) {
    const delimiterIndex = attribute.indexOf('=');

    if (delimiterIndex === -1) {
      // Skips tokens that cannot name an attribute, such as the `3` or `3-5` a
      // fence's `{3,3-5}` line-highlight meta splits into.
      if (
        attribute !== 'style' &&
        ATTRIBUTE_NAME_START_R.test(attribute) &&
        getAttributeName(attribute) !== null
      ) {
        props[getPropName(attribute)] = true;
      }
      continue;
    }

    const name = getAttributeName(attribute.slice(0, delimiterIndex).trim());

    if (name === null) continue;

    const value = attributeValueToNodePropValue(
      tag,
      name,
      unquote(attribute.slice(delimiterIndex + 1).trim()),
      sanitizeUrl
    );

    props[getPropName(name)] =
      typeof value === 'string' && startsWithCompleteElement(value)
        ? runInDocument(createDocument(ctx, options), () =>
            parseCurrentDocument(value.trim(), true)
          ).ast
        : value;
  }

  return props;
};

// ============================================================================
// BLOCK SYNTAX DETECTION
// ============================================================================

const matchDocumentHeading = (source: string): RegExpMatchArray | null =>
  matchHeading(source, Boolean(getDocument().options.enforceAtxHeadings));

/** Syntaxes interrupting a paragraph. */
const NON_PARAGRAPH_SYNTAXES: BlockSyntaxProbe[] = [
  (source) => matchBlockquote(source) !== null,
  (source) => matchFencedCode(source) !== null,
  CODE_BLOCK_R,
  (source) => matchDocumentHeading(source) !== null,
  (source) => matchTable(source) !== null,
  (source) => matchList(source, true) !== null,
  (source) => matchList(source, false) !== null,
  startsWithCustomComponent,
];

const HTML_SYNTAXES: BlockSyntaxProbe[] = [
  PARAGRAPH_R,
  startsWithHtmlBlockElement,
  (source) => matchComment(source) !== null,
  startsWithSelfClosingElement,
];

/** Whether the content of an element is made of blocks. */
const containsBlockSyntax = (source: string): boolean => {
  // Every block syntax but a paragraph opens with a punctuation or a digit
  if (isLetter(source.charCodeAt(0)) && source.indexOf('\n') === -1)
    return false;

  const start = source.replace(TRIM_STARTING_NEWLINES, '').slice(0, 2048);

  return (
    start.indexOf('\n\n') !== -1 ||
    some(NON_PARAGRAPH_SYNTAXES, start) ||
    (!getDocument().options.disableParsingRawHTML && some(HTML_SYNTAXES, start))
  );
};

/** First characters of the syntaxes interrupting a paragraph. */
const PARAGRAPH_DELIMITERS = '>`~#|*+-=<0123456789';

const matchParagraph = (
  source: string,
  state: ParseState
): RegExpMatchArray | null => {
  if (
    state.inHTML &&
    !state.prevCaptureHasBlankLine &&
    source.indexOf('\n\n') === -1
  )
    return null;

  let end = 0;

  while (end < source.length) {
    const newlineIndex = source.indexOf('\n', end);
    const nextLine = newlineIndex === -1 ? source.length : newlineIndex + 1;
    let start = end;

    while (source.charCodeAt(start) === 32 /* space */) start++;

    // A blank line ends the paragraph, and so does an indented code block
    if (start === source.length || start === newlineIndex || start - end >= 4)
      break;

    if (
      !isLetter(source.charCodeAt(start)) &&
      PARAGRAPH_DELIMITERS.includes(source.charAt(start)) &&
      some(NON_PARAGRAPH_SYNTAXES, source.slice(end, nextLine))
    )
      break;

    end = nextLine;
  }

  const paragraph = source.slice(0, end);
  const content = trimEnd(paragraph);

  return content ? toCapture(paragraph, undefined, content) : null;
};

// ============================================================================
// RULE FACTORIES
// ============================================================================

const INDENTED_ELEMENT_R = /^ {1,3}</;

/**
 * Raw HTML and custom components differ only in how their tag is spelled: both
 * trim the captured content, decide block or inline parsing from it, and render
 * the tag with its attributes. Raw HTML adds the elements whose content is
 * never parsed, and tracks whether we are inside an anchor.
 */
const pairedElementRule = (
  type: string,
  match: (source: string) => RegExpMatchArray | null,
  isRawHTML: boolean
): Rule<any> => ({
  _type: type,
  _scope: SCOPE_BOTH,
  _firstChars: '< ',
  _match: (source, state) => {
    if (isRawHTML && getDocument().options.disableParsingRawHTML) return null;

    // CommonMark grants HTML blocks an indentation of up to three spaces. An
    // element left to the paragraph rule would lose its opening tag as inline
    // HTML, along with every sibling following it.
    const canStart =
      source.charCodeAt(0) === 60 /* < */ ||
      (!isInlineState(state) &&
        state.prevCaptureIndent !== undefined &&
        INDENTED_ELEMENT_R.test(source));

    return canStart ? match(source) : null;
  },
  _parse(capture, parse, state) {
    const content = capture[3]!;
    const tagName = capture[1]!;
    const lowercaseTag = tagName.toLowerCase();
    const noInnerParse =
      isRawHTML && DO_NOT_PROCESS_HTML_ELEMENTS.includes(lowercaseTag);
    const tag = noInnerParse ? lowercaseTag : tagName;
    const node: any = {
      type,
      attrs: parseAttributes(tag, capture[2]!),
      noInnerParse,
      tag,
    };

    if (isRawHTML) state.inAnchor ||= lowercaseTag === 'a';

    if (noInnerParse) {
      node.text = content;

      // No attribute in HTML, and React throws on one besides the content
      if (tag === 'textarea' && node.attrs) {
        delete node.attrs.value;
        delete node.attrs.defaultValue;
      }
    } else {
      const trimmedContent = trimLeadingWhitespaceOutsideFences(
        content,
        HTML_LEFT_TRIM_AMOUNT_R.exec(content)![1]!
      );
      const parseContent = containsBlockSyntax(trimmedContent)
        ? parseBlock
        : parseInline;
      const wasInHTML = state.inHTML;

      state.inHTML = true;
      node.children = parseContent(parse, trimmedContent, state);
      state.inHTML = wasInHTML;
    }

    if (isRawHTML) state.inAnchor = false;

    return node;
  },
  _render: (node, output, state) =>
    createElement(
      node.tag,
      node.attrs
        ? cleanProps({ key: state.key, ...node.attrs })
        : { key: state.key },
      // Raw content: an HTML runtime inserts it as is, which must not be a way
      // around the filter
      node.text === undefined
        ? node.children
          ? output(node.children, state)
          : ''
        : getDocument().options.tagfilter
          ? renderText(node.text)
          : node.text
    ),
});

const listRule = (
  type: string,
  ordered: boolean,
  firstChars: string
): Rule<OrderedListNode | UnorderedListNode> => ({
  _type: type,
  _scope: SCOPE_BOTH,
  _firstChars: firstChars,
  _match(source, state) {
    const lineIndent = state.prevCaptureIndent;

    if (lineIndent === undefined || !(state.list ?? !isInlineState(state)))
      return null;

    const match = matchList(lineIndent ? lineIndent + source : source, ordered);

    // The indentation belongs to the list, which reads its nesting from it, but
    // it has already been consumed
    return (
      match && toCapture(match[0].slice(lineIndent.length), match[2], match[0])
    );
  },
  _parse(capture, parse, state) {
    const items = splitListItems(endWithNewline(capture[2]!), ordered);
    const { inline, list } = state;
    let isParagraph = false;

    state.list = true;

    const parsedItems = items.map(({ source, prefixLength }, index) => {
      // Slicing the prefix off is the same as stripping the item's own
      // indentation and then its bullet, because the bullet run is greedy.
      const content = stripIndentation(
        source.slice(prefixLength),
        prefixLength
      );

      // An item holding several blocks wraps its text in paragraphs, and so
      // does the last item when the previous one did
      isParagraph =
        content.indexOf('\n\n') !== -1 ||
        (isParagraph && index === items.length - 1);
      state.inline = !isParagraph;

      return parse(
        isParagraph ? endWithBlankLine(content) : trimEnd(content),
        state
      );
    });

    state.inline = inline;
    state.list = list;

    return {
      type,
      items: parsedItems,
      ordered,
      start: ordered ? parseInt(capture[1]!, 10) : undefined,
    } as OrderedListNode;
  },
  _render: (node, output, state) =>
    createParent(
      ordered ? 'ol' : 'ul',
      ordered
        ? cleanProps({ key: state.key, start: (node as OrderedListNode).start })
        : { key: state.key },
      node.items.map((item, index) =>
        createElement('li', { key: index }, output(item, state))
      )
    ),
});

/** Removes up to `width` leading spaces from each line. */
const stripIndentation = (source: string, width: number): string => {
  let result = '';
  let lineStart = 0;
  let copiedEnd = 0;

  for (;;) {
    let contentStart = lineStart;

    while (
      contentStart - lineStart < width &&
      source.charCodeAt(contentStart) === 32
    )
      contentStart++;

    if (contentStart > lineStart) {
      result += source.slice(copiedEnd, lineStart);
      copiedEnd = contentStart;
    }

    // Only the indented lines have something to remove
    lineStart = source.indexOf('\n ', contentStart) + 1;

    if (!lineStart) break;
  }

  return copiedEnd ? result + source.slice(copiedEnd) : source;
};

/**
 * Text between two identical delimiters, such as `**bold**`.
 *
 * @param firstChars - Characters the delimiter is made of.
 * @param delimiterLength - Number of times the character is repeated.
 */
const inlineFormatRule = (
  type: string,
  tag: string,
  firstChars: string,
  delimiterLength: 1 | 2,
  parseContent: (
    parse: NestedParser,
    source: string,
    state: ParseState
  ) => ParserResult[]
): Rule<any> => ({
  _type: type,
  _scope: SCOPE_INLINE,
  _firstChars: firstChars,
  _match: (source) => matchInlineFormat(source, delimiterLength),
  _parse: (capture, parse, state) => ({
    type,
    children: parseContent(parse, capture[2]!, state),
  }),
  _render: renderIn(tag),
});

// ============================================================================
// TEXT
// ============================================================================

/** Scratch capture reused by the text rule; see its `_match`. */
const TEXT_CAPTURE = toCapture('');

/**
 * Consumes a run of plain text, stopping before the next character that could
 * open another inline rule or a bare URL. Anchored so `test` leaves the stop
 * offset in `lastIndex` without allocating a match array, and so the scan
 * itself runs in the regex engine.
 *
 * The bare-URL guard is an alternation branch rather than a per-character
 * lookahead, because a lookahead is re-evaluated at every offset while this
 * branch is only reached on an `h`. `&` stops a run purely so that an HTML
 * entity can only ever sit at offset 0 of a text node; adjacent text nodes are
 * merged by the parser, so the tree is unchanged.
 */
const TEXT_RUN_R = /(?:[^\n&h!*:<=[\\_`~]+|h(?!ttp))*/y;

/** A newline, with the indentation of the list item following it. */
const TEXT_NEWLINE_R = /^\n(?: *(?=[*+\-0-9]))?/;

/**
 * End of a run of plain text.
 *
 * @param start - Number of characters belonging to the run, whatever they are.
 */
const getTextEnd = (source: string, start = 1): number => {
  TEXT_RUN_R.lastIndex = start;
  TEXT_RUN_R.test(source);

  const end = TEXT_RUN_R.lastIndex;

  // A run never contains a newline, so a hard line break (`  \n`) it swallowed
  // can only sit right before its end.
  return end >= start + 2 &&
    source.charCodeAt(end) === 10 &&
    source.charCodeAt(end - 1) === 32 &&
    source.charCodeAt(end - 2) === 32
    ? end - 2
    : end;
};

const isLetter = (code: number): boolean => {
  const letter = code | 32;

  return code > 127 || (letter > 96 && letter < 123);
};

/** Whether each ASCII character always belongs to the text it is found in. */
const IS_PLAIN_TEXT = Array.from(
  { length: 128 },
  (_, code) => !'\n&h!*:<=[\\_`~'.includes(String.fromCharCode(code))
);

/**
 * Text following its first character. In the middle of a line, a delimiter that
 * opens nothing belongs to it: a lone `=`, `~`, `&` or `!`, a `*` before a space.
 */
const MID_LINE_TEXT_R =
  /(?:[^\n&h!*:<=[\\_`~]+|h(?!ttp)|!(?!\[)|=(?!=)|~(?!~)|&(?![a-z0-9#])|:(?![a-z0-9_-])|[*_](?=[ \n])|<(?=[ >]))*/iy;

/**
 * End of the text a source opens with, or 0 when its first character may open
 * another inline rule.
 *
 * At the start of a line only a letter cannot, as a list or an element may be
 * indented. `h` is left out for the bare URLs.
 */
const readText = (source: string, isMidLine: boolean): number => {
  const firstCode = source.charCodeAt(0);

  if (firstCode === 104 /* h */) return 0;

  if (!isLetter(firstCode)) {
    const nextCode = source.charCodeAt(1);

    if (
      !isMidLine ||
      !IS_PLAIN_TEXT[firstCode] ||
      firstCode === 124 /* | */ ||
      (firstCode === 32 && (nextCode === 32 || nextCode === 10))
    )
      return 0;
  }

  let end = 1;

  for (;;) {
    MID_LINE_TEXT_R.lastIndex = end;
    MID_LINE_TEXT_R.test(source);
    end = MID_LINE_TEXT_R.lastIndex;

    if (source.charCodeAt(end) !== 10 /* \n */) return end;

    if (source.charCodeAt(end - 1) === 32 && source.charCodeAt(end - 2) === 32)
      return end - 2;

    // The next line goes on with the text, unless it may open a list
    if (!isLetter(source.charCodeAt(end + 1))) return end;

    end++;
  }
};

const matchText = (source: string): RegExpMatchArray | null => {
  const code = source.charCodeAt(0);

  if (code === 10 /* \n */) return TEXT_NEWLINE_R.exec(source);

  if (code === 58 /* : */) {
    const shortcode = SHORTCODE_R.exec(source);

    if (shortcode) return shortcode;
  }

  // Text is the most frequent capture by a wide margin, and its `_parse` never
  // re-enters the parser, so one scratch array serves every run.
  TEXT_CAPTURE[0] = source.slice(
    0,
    getTextEnd(source, code === 96 /* ` */ ? getUnmatchedBacktickCount() : 1)
  );

  return TEXT_CAPTURE;
};

const decodeEntity = (entity: string, name: string): string => {
  // `#65` and `#x41` read as the numbers `065` and `0x41`
  if (name.startsWith('#')) {
    const codePoint = Number(`0${name.slice(1)}`);

    return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : entity;
  }

  const character =
    getDocument().ctx.namedCodesToUnicode?.[name] ??
    NAMED_CODES_TO_UNICODE[name];

  // Not a string for a name such as `constructor`
  return (typeof character === 'string' && character) || entity;
};

// ============================================================================
// RULES
// ============================================================================

/** Definition of a reference, which may be named `constructor`. */
const findReference = (
  label: string
): MarkdownReferences[string] | undefined => {
  const { references } = getDocument();

  return hasOwn(references, label) ? references[label] : undefined;
};

/** Number of previous headings with this slug, which now counts one more. */
const countSlug = (slug: string): number => {
  const document = getDocument();

  if (document.firstSlug === undefined) {
    document.firstSlug = slug;
    return 0;
  }

  document.slugCounts ??= new Map([[document.firstSlug, 1]]);

  const count = document.slugCounts.get(slug) ?? 0;

  document.slugCounts.set(slug, count + 1);

  return count;
};

const decodeLeadingEntity = (text: string): string => {
  const match = ENTITY_R.exec(text);

  return match
    ? decodeEntity(match[0], match[1]!) + text.slice(match[0].length)
    : text;
};

const LINK_RULE: Rule<any> = {
  _type: RuleType.link,
  _scope: SCOPE_INLINE_WITH_LINKS,
  _firstChars: '[',
  _match: matchLink,
  _parse: (capture, parse, state) => ({
    type: RuleType.link,
    children: parseSimpleInline(parse, capture[1]!, state),
    target: unescapeString(capture[2]),
    title: unescapeString(capture[3]) || undefined,
  }),
  _render: (node, output, state) =>
    renderLink(state, node.target, node.title, output(node.children, state)),
};

/** Every rule, the first ones taking precedence. */
const RULES: Rule<any>[] = [
  // Nothing else matches a plain link, unless it is labelled like a footnote
  { ...LINK_RULE, _match: matchPlainLink },
  // Anything that must scan the source before everything else
  {
    _type: RuleType.codeBlock,
    _scope: SCOPE_BLOCK,
    _firstChars: ' ',
    _match: CODE_BLOCK_R,
    _parse: (capture) => ({
      type: RuleType.codeBlock,
      lang: undefined,
      text: unescapeString(trimEnd(capture[0].replace(/^ {4}/gm, ''))),
    }),
    _render(node, _output, state) {
      const className = `lang-${node.lang || 'plaintext'}`;

      return createElement(
        'pre',
        { key: state.key },
        createElement(
          'code',
          node.attrs
            ? cleanProps({
                ...node.attrs,
                className: node.attrs.className
                  ? `${node.attrs.className} ${className}`
                  : className,
              })
            : { className },
          renderText(node.text, true)
        )
      );
    },
  },
  {
    _type: RuleType.codeFenced,
    _scope: SCOPE_BLOCK,
    _firstChars: '`~',
    _match: matchFencedCode,
    _parse: (capture) => ({
      attrs: parseAttributes('code', capture[3] ?? ''),
      lang: capture[2],
      text: capture[4],
      type: RuleType.codeBlock,
    }),
  },
  {
    _type: RuleType.footnote,
    _scope: SCOPE_BLOCK,
    _firstChars: '[',
    _match: (source) => matchLabel(source, '^', FOOTNOTE_R),
    _parse(capture) {
      getDocument().footnotes.push({
        footnote: capture[2]!,
        identifier: capture[1]!,
      });

      return { type: RuleType.footnote };
    },
    _render: () => null,
  },
  {
    _type: RuleType.headingSetext,
    _scope: SCOPE_BLOCK,
    _match(source, state) {
      const underlineStart = source.indexOf('\n') + 1;
      const code = source.charCodeAt(underlineStart);

      return state.prevCaptureIndent !== undefined &&
        (code === 61 /* = */ || code === 45) /* - */ &&
        source.charCodeAt(underlineStart + 2) === code
        ? HEADING_SETEXT_R.exec(source)
        : null;
    },
    _parse: (capture, parse, state) => ({
      children: parseInline(parse, capture[1]!, state),
      level: capture[2] === '=' ? 1 : 2,
      type: RuleType.heading,
    }),
  },
  {
    _type: RuleType.linkAngleBraceStyleDetector,
    _scope: SCOPE_INLINE_WITH_LINKS,
    _firstChars: '<',
    _match: matchAutolink,
    _parse(capture) {
      let text = capture[1]!;
      let target = text;

      if (text.indexOf('@') !== -1 && text.indexOf('//') === -1) {
        text = text.replace('mailto:', '');
        target = `mailto:${text}`;
      }

      return {
        children: [{ text, type: RuleType.text }],
        target,
        type: RuleType.link,
      };
    },
  },
  {
    _type: RuleType.linkBareUrlDetector,
    _scope: SCOPE_INLINE_WITH_LINKS,
    _firstChars: 'h',
    _match: (source, state) =>
      state.inAnchor || getDocument().options.disableAutoLink
        ? null
        : LINK_AUTOLINK_BARE_URL_R.exec(source),
    _parse: (capture) => ({
      children: [{ text: capture[1], type: RuleType.text }],
      target: capture[1],
      type: RuleType.link,
    }),
  },
  {
    _type: RuleType.ref,
    _scope: SCOPE_BOTH,
    _firstChars: '[',
    _match: (source) => matchLabel(source, ':', REFERENCE_IMAGE_OR_LINK),
    _parse(capture) {
      // Assigning `__proto__` would change the references found by inheritance
      if (capture[1] !== '__proto__') {
        getDocument().references[capture[1]!] = {
          target: capture[2]!,
          title: capture[4],
        };
      }

      return { type: RuleType.ref };
    },
    _render: () => null,
  },
  {
    _type: RuleType.refImage,
    _scope: SCOPE_INLINE,
    _firstChars: '!',
    _match: (source) => matchReference(source, REFERENCE_IMAGE_R),
    _parse: (capture) => ({
      type: RuleType.refImage,
      alt: unescapeString(capture[1]) || undefined,
      ref: capture[2],
    }),
    _render(node, _output, state) {
      const reference = findReference(node.ref);

      return reference
        ? renderImage(state, reference.target, node.alt, reference.title)
        : null;
    },
  },
  {
    _type: RuleType.refLink,
    _scope: SCOPE_INLINE_WITH_LINKS,
    _firstChars: '[',
    _match: (source) => matchReference(source, REFERENCE_LINK_R),
    _parse: (capture, parse, state) => ({
      type: RuleType.refLink,
      children: parseSimpleInline(parse, capture[1]!, state),
      fallbackChildren: capture[0],
      ref: capture[2],
    }),
    _render(node, output, state) {
      const reference = findReference(node.ref);

      return reference
        ? renderLink(
            state,
            reference.target,
            reference.title,
            output(node.children, state)
          )
        : createElement(
            'span',
            { key: state.key },
            renderText(node.fallbackChildren)
          );
    },
  },
  pairedElementRule(RuleType.customComponent, matchCustomComponent, false),

  // Block-level constructs, and the inline ones opening like them
  {
    _type: RuleType.blockQuote,
    _scope: SCOPE_BLOCK,
    _firstChars: '>',
    _match: matchBlockquote,
    _parse(capture, parse, state) {
      const quote = capture[0].replace(BLOCKQUOTE_TRIM_LEFT_MULTILINE_R, '');
      const [header, alert] = BLOCKQUOTE_ALERT_R.exec(quote) ?? [''];
      const content = quote.slice(header!.length);
      const parseContent =
        content.indexOf('\n') === -1 ? parseInline : parseBlock;

      return {
        type: RuleType.blockQuote,
        alert,
        children: parseContent(parse, content, state),
      };
    },
    _render(node, output, state) {
      const { alert, children } = node;

      return createElement(
        'blockquote',
        cleanProps({
          key: state.key,
          className: alert
            ? `markdown-alert-${slugifyText(alert.toLowerCase())}`
            : undefined,
        }),
        output(
          alert
            ? // A new array: the tree may be rendered again
              [
                {
                  attrs: {},
                  children: [{ type: RuleType.text, text: alert }],
                  noInnerParse: true,
                  type: RuleType.htmlBlock,
                  tag: 'header',
                },
                ...children,
              ]
            : children,
          state
        )
      );
    },
  },
  {
    _type: RuleType.breakLine,
    _scope: SCOPE_BOTH,
    _firstChars: ' ',
    _match: BREAK_LINE_R,
    _parse: parseNothing(RuleType.breakLine),
    _render: renderEmpty('br'),
  },
  {
    _type: RuleType.breakThematic,
    _scope: SCOPE_BLOCK,
    _firstChars: '-*_',
    _match: BREAK_THEMATIC_R,
    _parse: parseNothing(RuleType.breakThematic),
    _render: renderEmpty('hr'),
  },
  {
    _type: RuleType.footnoteReference,
    _scope: SCOPE_INLINE_WITH_LINKS,
    _firstChars: '[',
    _match: (source) => matchLabel(source, '^', FOOTNOTE_REFERENCE_R),
    _parse: (capture) => ({
      type: RuleType.footnoteReference,
      target: `#${slugifyText(capture[1]!)}`,
      text: capture[1],
    }),
    _render: (node, _output, state) =>
      renderLink(
        state,
        node.target,
        undefined,
        createElement('sup', { key: state.key }, renderText(node.text))
      ),
  },
  {
    _type: RuleType.gfmTask,
    _scope: SCOPE_INLINE_WITH_LINKS,
    _firstChars: '[',
    _match: (source) =>
      source.charCodeAt(2) === 93 /* ] */ ? GFM_TASK_R.exec(source) : null,
    _parse: (capture) => ({
      type: RuleType.gfmTask,
      completed: capture[1] === 'x',
    }),
    _render: (node, _output, state) =>
      createElement('input', {
        checked: node.completed,
        key: state.key,
        readOnly: true,
        type: 'checkbox',
      }),
  },
  {
    _type: RuleType.heading,
    _scope: SCOPE_BLOCK,
    _firstChars: '#',
    _match: matchDocumentHeading,
    _parse(capture, parse, state) {
      const text = capture[2]!;
      const slug = slugifyText(text) || 'section';
      const count = countSlug(slug);

      return {
        type: RuleType.heading,
        children: parseInline(parse, text, state),
        id: count ? `${slug}-${count}` : slug,
        level: capture[1]!.length as HeadingNode['level'],
      };
    },
    _render: (node, output, state) =>
      createElement(
        `h${node.level}`,
        // A setext heading has no id
        node.id === undefined
          ? { key: state.key }
          : { id: node.id, key: state.key },
        output(node.children, state)
      ),
  },
  pairedElementRule(RuleType.htmlBlock, matchHtmlBlockElement, true),
  {
    _type: RuleType.htmlComment,
    _scope: SCOPE_BOTH,
    _firstChars: '<',
    _match: matchComment,
    _parse: parseNothing(RuleType.htmlComment),
    _render: () => null,
  },
  {
    _type: RuleType.htmlSelfClosing,
    _scope: SCOPE_BOTH,
    _firstChars: '<',
    _match: (source) =>
      getDocument().options.disableParsingRawHTML
        ? null
        : matchSelfClosingElement(source),
    _parse: (capture) => ({
      type: RuleType.htmlSelfClosing,
      attrs: parseAttributes(capture[1]!, capture[2] ?? ''),
      tag: capture[1],
    }),
    _render: (node, _output, state) =>
      createElement(node.tag, cleanProps({ key: state.key, ...node.attrs })),
  },
  {
    _type: RuleType.image,
    _scope: SCOPE_INLINE,
    _firstChars: '!',
    _match: matchImage,
    _parse: (capture) => ({
      type: RuleType.image,
      alt: unescapeString(capture[1]),
      target: unescapeString(capture[2]),
      title: unescapeString(capture[3]) || undefined,
    }),
    _render: (node, _output, state) =>
      renderImage(state, node.target, node.alt, node.title),
  },
  listRule(RuleType.orderedList, true, ' 0123456789'),
  {
    _type: RuleType.table,
    _scope: SCOPE_BLOCK,
    _firstChars: '|',
    _match: matchTable,
    _parse(capture, parse, state) {
      state.inline = true;

      const align = capture[2] ? parseTableAlign(capture[2]) : [];
      const cells = parseTableCells(capture[3] ?? '', parse, state);
      const header = parseTableRow(capture[1]!, parse, state, cells.length > 0);

      state.inline = false;

      return cells.length
        ? { type: RuleType.table, align, cells, header }
        : { children: header.flat(), type: RuleType.paragraph };
    },
    _render(node: TableNode, output, state) {
      const renderRow = (tag: string, row: ParserResult[][]): unknown[] =>
        row.map((cell, index) => {
          const textAlign = node.align[index];

          return createElement(
            tag,
            {
              key: index,
              style: textAlign && textAlign !== 'left' ? { textAlign } : {},
            },
            output(cell, state)
          );
        });

      return createElement(
        'table',
        { key: state.key },
        createElement(
          'thead',
          { key: 'thead' },
          createParent('tr', null, renderRow('th', node.header))
        ),
        createParent(
          'tbody',
          { key: 'tbody' },
          node.cells.map((row, index) =>
            createParent('tr', { key: index }, renderRow('td', row))
          )
        )
      );
    },
  },
  {
    _type: RuleType.tableSeparator,
    _scope: SCOPE_INLINE,
    _firstChars: '|',
    _match: (_source, state) => (state.inTable ? toCapture('|') : null),
    _parse: parseNothing(RuleType.tableSeparator),
    _render: () => ' | ',
  },
  {
    _type: RuleType.textEscaped,
    _scope: SCOPE_INLINE,
    _firstChars: '\\',
    _match: (source) =>
      isLetter(source.charCodeAt(1)) && source.charCodeAt(1) < 128
        ? null
        : TEXT_ESCAPED_R.exec(source),
    _parse: (capture) => ({ text: capture[1], type: RuleType.text }),
  },
  listRule(RuleType.unorderedList, false, ' *+-'),

  // Inline elements
  inlineFormatRule(
    RuleType.textBolded,
    'strong',
    '*_',
    2,
    (parse, source, state) => parse(source, state)
  ),
  {
    _type: RuleType.codeInline,
    _scope: SCOPE_INLINE,
    _firstChars: '`',
    _match: matchInlineCode,
    _parse: (capture) => ({
      type: RuleType.codeInline,
      text: unescapeString(capture[2]),
    }),
    _render: (node, _output, state) =>
      createElement('code', { key: state.key }, renderText(node.text, true)),
  },
  LINK_RULE,
  {
    _type: RuleType.newlineCoalescer,
    // Blank lines are so frequent that the parser reads them itself
    _scope: 0,
    _match: () => null,
    _parse: parseNothing(RuleType.newlineCoalescer),
    _render: () => '\n',
  },
  {
    _type: RuleType.paragraph,
    _scope: SCOPE_BLOCK,
    _match: matchParagraph,
    _parse: (capture, parse, state) => ({
      type: RuleType.paragraph,
      children: parseInline(parse, capture[2]!, state),
    }),
    _render: renderIn('p'),
  },
  inlineFormatRule(
    RuleType.textEmphasized,
    'em',
    '*_',
    1,
    (parse, source, state) => parse(source, state)
  ),
  inlineFormatRule(RuleType.textMarked, 'mark', '=', 2, parseInline),
  inlineFormatRule(RuleType.textStrikethroughed, 'del', '~', 2, parseInline),

  // Whatever is left
  {
    _type: RuleType.text,
    _scope: SCOPE_INLINE,
    _match: matchText,
    // `&` stops a run, so an entity can only ever open one: testing the first
    // character replaces a scan of every text node in the document.
    _parse: ([text]) => ({
      type: RuleType.text,
      text:
        text.charCodeAt(0) === 38 /* & */ ? decodeLeadingEntity(text) : text,
    }),
    _render: (node) => renderText(node.text),
  },
];

const parseSource = parserFor(RULES, readText);

export const renderNodes = rendererFor(RULES);

/**
 * Parses the source of the current document, collecting its definitions.
 *
 * @param isNested - Whether the source is part of the document being parsed.
 */
export const parseCurrentDocument = (
  markdown: string,
  isNested = false
): ParsedMarkdown => {
  if (!isNested) resetLimits(markdown.length);

  const { footnotes, references, options } = getDocument();
  const source =
    !options.preserveFrontmatter && markdown.charCodeAt(0) === 45 /* - */
      ? markdown.replace(FRONT_MATTER_R, '')
      : markdown;
  const trimmedSource =
    source.charCodeAt(0) === 10 /* \n */
      ? source.replace(TRIM_STARTING_NEWLINES, '')
      : source;
  const inline =
    options.forceInline ||
    (!options.forceBlock &&
      trimmedSource.indexOf('\n') === -1 &&
      !BLOCK_LINE_R.test(trimmedSource));
  const ast = parseSource(
    inline ? source : endWithBlankLine(trimmedSource),
    createState(inline)
  );

  for (const definition of footnotes) {
    definition.parsedAst = parseSource(definition.footnote, createState(true));
  }

  return { ast, footnotes, references, inline };
};
