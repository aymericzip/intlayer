// ============================================================================
// RULE TYPES
// ============================================================================

/**
 * Analogous to `node.type`. Please note that the values here may change at any time,
 * so do not hard code against the value directly.
 */
export const RuleType = {
  blockQuote: '0',
  breakLine: '1',
  breakThematic: '2',
  codeBlock: '3',
  codeFenced: '4',
  codeInline: '5',
  footnote: '6',
  footnoteReference: '7',
  gfmTask: '8',
  heading: '9',
  headingSetext: '10',
  /** only available if not `disableHTMLParsing` */
  htmlBlock: '11',
  htmlComment: '12',
  /** only available if not `disableHTMLParsing` */
  htmlSelfClosing: '13',
  /** Custom components like <Tabs>, <TabItem> */
  customComponent: '34',
  image: '14',
  link: '15',
  /** emits a `link` 'node', does not render directly */
  linkAngleBraceStyleDetector: '16',
  /** emits a `link` 'node', does not render directly */
  linkBareUrlDetector: '17',
  newlineCoalescer: '19',
  orderedList: '20',
  paragraph: '21',
  ref: '22',
  refImage: '23',
  refLink: '24',
  table: '25',
  tableSeparator: '26',
  text: '27',
  textBolded: '28',
  textEmphasized: '29',
  textEscaped: '30',
  textMarked: '31',
  textStrikethroughed: '32',
  unorderedList: '33',
} as const;

// In test environment, use human-readable keys for easier debugging
if (process.env.NODE_ENV === 'test') {
  Object.keys(RuleType).forEach((key) => {
    (RuleType as any)[key] = key;
  });
}

export type RuleTypeValue = (typeof RuleType)[keyof typeof RuleType];

// ============================================================================
// RULE SCOPE CONSTANTS
// ============================================================================

/**
 * Where a rule applies, as a bitmask matched against the scope being parsed:
 * block content, inline content, or the text of a link, which holds no links.
 */
export const SCOPE_BLOCK = 1;
export const SCOPE_INLINE_WITH_LINKS = 2;
export const SCOPE_INLINE_WITHOUT_LINKS = 4;
export const SCOPE_INLINE =
  SCOPE_INLINE_WITH_LINKS | SCOPE_INLINE_WITHOUT_LINKS;
export const SCOPE_BOTH = SCOPE_BLOCK | SCOPE_INLINE;

// ============================================================================
// ATTRIBUTE MAPPING
// ============================================================================

/**
 * Map of HTML attributes to their JSX prop equivalents.
 * Some renderers use camelCase for certain attributes.
 */
export const ATTRIBUTE_TO_NODE_PROP_MAP: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
};

for (const name of (
  'allowFullScreen autoComplete autoFocus autoPlay cellPadding ' +
  'cellSpacing charSet classId colSpan contentEditable contextMenu ' +
  'crossOrigin encType formAction formEncType formMethod ' +
  'formNoValidate formTarget frameBorder hrefLang inputMode ' +
  'keyParams keyType marginHeight marginWidth maxLength mediaGroup ' +
  'minLength noValidate radioGroup readOnly rowSpan spellCheck ' +
  'srcDoc srcLang srcSet tabIndex useMap'
).split(' ')) {
  ATTRIBUTE_TO_NODE_PROP_MAP[name.toLowerCase()] = name;
}

// ============================================================================
// NAMED CODES TO UNICODE
// ============================================================================

/**
 * Default HTML entity to unicode mappings.
 */
export const NAMED_CODES_TO_UNICODE: Record<string, string> = {
  amp: '\u0026',
  apos: '\u0027',
  gt: '\u003e',
  lt: '\u003c',
  nbsp: '\u00a0',
  quot: '\u201c',
};

// ============================================================================
// SPECIAL ELEMENTS
// ============================================================================

/** HTML elements that should not have their content processed */
export const DO_NOT_PROCESS_HTML_ELEMENTS = [
  'style',
  'script',
  'pre',
  'textarea',
];

/** Elements without content: a closing tag does not pair with them. */
export const VOID_TAG_R =
  /^(?:area|base|br|col|embed|hr|img|input|link|menuitem|meta|param|source|track|wbr)$/i;

/**
 * Attributes a source never sets, whatever the framework: event handlers, which
 * run code, and the props replacing the content of an element with raw HTML or
 * breaking its rendering.
 */
export const FORBIDDEN_ATTRIBUTE_R =
  /^(?:on(?=[a-z:])(?!(?:ce|e|line|ly)$)|(?:prop|attr|bool|use):|_?innerHTML$|outerHTML$|dangerouslySetInnerHTML$|innerText$|textContent$|srcdoc$|children$|ref$|__proto__$)/i;

/** Attributes that require URL sanitization, in lower case */
export const ATTRIBUTES_TO_SANITIZE = [
  'src',
  'href',
  'xlink:href',
  'data',
  'formaction',
  'action',
];

// ============================================================================
// REGEX PATTERNS
// ============================================================================

/** First character of a valid attribute name (a letter, `_` or `:`). */
export const ATTRIBUTE_NAME_START_R = /^[A-Z_:]/i;

/** Blockquote patterns */
export const BLOCKQUOTE_TRIM_LEFT_MULTILINE_R = /^ *> ?/gm;
export const BLOCKQUOTE_ALERT_R = /^\[!([^\]]*)\]\n/;

/** Line break patterns */
export const BREAK_LINE_R = /^(?=( {2,}))\1\n/;
export const BREAK_THEMATIC_R = /^(?:([-*_])( *\1){2,}) *(?:\n *)+\n/;

/** Code block patterns */
// The body is consumed a whole line at a time rather than character by
// character: a closing fence only ever starts a line, so the backreference is
// tested once per line instead of once per character. The trailing `$` branch
// inside the loop keeps an unterminated fence that ends without a newline.
// Every repetition starts on a new line, so a line holding several runs of four
// spaces cannot be split in more than one way.
export const CODE_BLOCK_R = /^ {4}[^\n]+(?:\n+ {4}[^\n]+)*(?:\n *)+\n?/;
/** A single line opening or closing a fenced code block, with its indentation. */
export const FENCE_DELIMITER_R = /^([ \t]*)(`{3,}|~{3,})/;
export const CR_NEWLINE_R = /\r\n?/g;

/** Footnote patterns. Labels are bounded, like those of CommonMark. */
export const FOOTNOTE_R =
  /^\[\^([^\]]{1,999})](:(.*)((\n+ {4,}.*)|(\n(?!\[\^).+))*)/;
export const FOOTNOTE_REFERENCE_R = /^\[\^([^\]]{1,999})]/;

/** Form feed */
export const FORMFEED_R = /\f/g;

/** Front matter */
export const FRONT_MATTER_R = /^---[ \t]*\n[\s\S]*?\n---[ \t]*\n/;

/** GFM task */
export const GFM_TASK_R = /^\[([x ])\]/;

/** Heading patterns */
export const HEADING_SETEXT_R = /^([^\n]+)\n *(=|-)\2{2,} *\n/;

/** HTML patterns */

/** An HTML entity opening a text. */
export const ENTITY_R = /^&([a-z0-9]+|#[0-9]{1,6}|#x[0-9a-fA-F]{1,6});/i;
export const HTML_CUSTOM_ATTR_R = /^(data|aria|x)-[a-z_][a-z\d_.-]*$/;

/** Interpolation */
export const INTERPOLATION_R = /^\{.*\}$/;

/** Link patterns */
const LINK_INSIDE =
  '(?:\\[[^\\[\\]]*(?:\\[[^\\[\\]]*\\][^\\[\\]]*)*\\]|[^\\[\\]])*';
/** What follows a link target; `title` is the pattern of the title's text. */
const generateLinkEnd = (title: string): string =>
  `>?(?:\\s+['"]${title}['"])?\\s*\\)`;
const LINK_END_AHEAD = `(?=${generateLinkEnd('[\\s\\S]*?')})`;
const LINK_HREF_PART = '(?:\\([^)]*\\)|[^\\s\\\\(]|\\\\.)';
/**
 * A link target, whose parentheses are balanced when possible. The second
 * branch reads the last `(` as a plain character, and stops at the next `)`:
 * going past it would overlap with the balanced reading and backtrack
 * exponentially.
 */
const LINK_HREF =
  `${LINK_HREF_PART}*?${LINK_END_AHEAD}|` +
  `${LINK_HREF_PART}*\\((?:[^\\s\\\\)]|\\\\(?!\\)).)*?${LINK_END_AHEAD}`;
/** Text of a link, up to the parenthesis opening its target. */
export const LINK_TEXT_R = new RegExp(`^\\[(${LINK_INSIDE})\\]\\(`);
export const LINK_TARGET_R = new RegExp(
  `<?(${LINK_HREF})${generateLinkEnd('([\\s\\S]*?)')}`,
  'y'
);
export const LINK_AUTOLINK_BARE_URL_R = /^(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/;
export const CAPTURE_LETTER_AFTER_HYPHEN = /-([a-z])?/gi;

/** Line separating the header of a table from its rows. */
export const TABLE_SEPARATOR_R = / *((?:\| *)?[-:]+ *\|[-| :]*)\n/y;
/** Separator cell aligned to the right, or centered when group 1 is set. */
export const TABLE_ALIGN_R = /^ *(:?)-+: *$/;
export const TABLE_TRIM_PIPES = /(^ *\||\| *$)/g;

/** Paragraph */
export const PARAGRAPH_R = /^[^\n]+(?: {2}\n|\n{2,})/;

/** Reference patterns */
export const REFERENCE_IMAGE_OR_LINK =
  /^\[([^\]]{0,999})\]:\s+<?([^\s>]+)>?\s*("([^"]*)")?/;
export const REFERENCE_IMAGE_R = /^!\[([^\]]{0,999})\] ?\[([^\]]{0,999})\]/;
export const REFERENCE_LINK_R = /^\[([^\]]{0,999})\] ?\[([^\]]{0,999})\]/;

/** Single line read as a block. */
export const BLOCK_LINE_R = /^(?:[-*]\s|#| {2}|--|>\s)/;

/** Tabs, which `normalizeWhitespace` widens to four spaces. */
export const TAB_R = /\t/g;
export const TRIM_STARTING_NEWLINES = /^\n+/;
export const HTML_LEFT_TRIM_AMOUNT_R = /^\n*([ \t]*)/;

/** Text formatting patterns */
export const TEXT_ESCAPED_R = /^\\([^0-9A-Za-z\s])/;
export const UNESCAPE_R = /\\([^0-9A-Za-z\s])/g;

/** Shortcode pattern */
export const SHORTCODE_R = /^(:[a-zA-Z0-9-_]+:)/;

// ============================================================================
// LIST TYPE CONSTANTS
// ============================================================================

export type ListType = 1 | 2;
