// ============================================================================
// RUNTIME TYPES - Framework adapters provide these
// ============================================================================

/**
 * Permissive element type - core doesn't care what frameworks accept.
 * Can be a string tag ('div', 'span') or any component (function, object, class)
 */
export type ElementType = string | any;

/**
 * Simple HTML tag type - no need to enumerate all tags
 */
export type HTMLTag = string;

/**
 * Runtime interface that framework adapters must implement.
 * This allows the markdown compiler to work with any framework.
 */
export type MarkdownRuntime = {
  /**
   * Create an element. Signature matches common UI runtimes.
   * @param type - Tag name or component
   * @param props - Element properties
   * @param children - Child elements
   */
  createElement: (
    type: ElementType,
    props: Record<string, any> | null,
    ...children: any[]
  ) => unknown;

  /**
   * Fragment component for grouping without wrapper DOM node.
   * Optional - falls back to array if not provided.
   */
  Fragment?: any;

  /**
   * Normalize props for runtime differences.
   * Called before createElement with (tag, props).
   *
   * Examples:
   * - { className } -> { className } (no change needed)
   * - { className } -> { class }
   * - { htmlFor } -> { for }
   */
  normalizeProps?: (
    tag: HTMLTag,
    props: Record<string, any>
  ) => Record<string, any>;

  /**
   * Escape a text, for the runtimes concatenating HTML strings. Left out, the
   * text is passed as is to `createElement`, which must not read it as HTML.
   * @param isLiteral - Whether an entity (`&lt;`) must be displayed as written
   */
  escapeText?: (text: string, isLiteral: boolean) => string;

  /**
   * Adapter-specific helpers can be exposed without coupling core.
   */
  [key: string]: unknown;
};

/**
 * Context passed to the compiler containing runtime and configuration.
 */
export type MarkdownContext<T> = {
  /** Framework runtime (createElement, etc.) */
  runtime: MarkdownRuntime;
  /** Component components for HTML tags */
  components?: ComponentOverrides<T>;
  /** Custom URL sanitizer */
  sanitizer?: (url: string, tag: HTMLTag, attr: string) => string | null;
  /** Custom slugify function for heading IDs */
  slugify?: (text: string, defaultFn: (input: string) => string) => string;
  /** Custom named codes to unicode mappings */
  namedCodesToUnicode?: Record<string, string>;
};

// ============================================================================
// PARSER STATE TYPES
// ============================================================================

/**
 * Parser state passed through parsing and rendering.
 */
export type ParseState = {
  /** true if the current content is inside anchor link grammar */
  inAnchor?: boolean;
  /** true if parsing in an HTML context */
  inHTML?: boolean;
  /** true if parsing in an inline context (subset of rules around formatting and links) */
  inline?: boolean;
  /** true if in a table */
  inTable?: boolean;
  /** use this for the `key` prop */
  key?: string | number;
  /** true if in a list */
  list?: boolean;
  /**
   * Indentation of the line already consumed, when everything captured since
   * the last newline is whitespace — `undefined` when the cursor sits mid-line.
   * Incrementally derived lookbehind, so rules never rescan consumed source.
   */
  prevCaptureIndent?: string;
  /** true when a blank line has been consumed, i.e. the lookbehind holds `\n\n` */
  prevCaptureHasBlankLine?: boolean;
  /** true if parsing in inline context w/o links */
  simple?: boolean;
};

// ============================================================================
// AST NODE TYPES
// ============================================================================

export type BlockQuoteNode = {
  type: string;
  alert?: string;
  children: ParserResult[];
};

export type BreakLineNode = {
  type: string;
};

export type BreakThematicNode = {
  type: string;
};

export type CodeBlockNode = {
  type: string;
  attrs?: Record<string, any>;
  lang?: string;
  text: string;
};

export type CodeFencedNode = {
  type: string;
};

export type CodeInlineNode = {
  type: string;
  text: string;
};

export type FootnoteNode = {
  type: string;
};

export type FootnoteReferenceNode = {
  type: string;
  target: string;
  text: string;
};

export type GFMTaskNode = {
  type: string;
  completed: boolean;
};

export type HeadingNode = {
  type: string;
  children: ParserResult[];
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
};

export type HeadingSetextNode = {
  type: string;
};

export type HTMLCommentNode = {
  type: string;
};

export type ImageNode = {
  type: string;
  alt?: string;
  target: string;
  title?: string;
};

export type LinkNode = {
  type: string;
  children: ParserResult[];
  target: string;
  title?: string;
};

export type LinkAngleBraceNode = {
  type: string;
};

export type LinkBareURLNode = {
  type: string;
};

export type OrderedListNode = {
  type: string;
  items: ParserResult[][];
  ordered: true;
  start?: number;
};

export type UnorderedListNode = {
  type: string;
  items: ParserResult[][];
  ordered: false;
};

export type NewlineNode = {
  type: string;
};

export type ParagraphNode = {
  type: string;
  children: ParserResult[];
};

export type ReferenceNode = {
  type: string;
};

export type ReferenceImageNode = {
  type: string;
  alt?: string;
  ref: string;
};

export type ReferenceLinkNode = {
  type: string;
  children: ParserResult[];
  fallbackChildren: string;
  ref: string;
};

export type TableNode = {
  type: string;
  align: ('left' | 'right' | 'center')[];
  cells: ParserResult[][][];
  header: ParserResult[][];
};

export type TableSeparatorNode = {
  type: string;
};

export type TextNode = {
  type: string;
  text: string;
};

export type BoldTextNode = {
  type: string;
  children: ParserResult[];
};

export type ItalicTextNode = {
  type: string;
  children: ParserResult[];
};

export type EscapedTextNode = {
  type: string;
};

export type MarkedTextNode = {
  type: string;
  children: ParserResult[];
};

export type StrikethroughTextNode = {
  type: string;
  children: ParserResult[];
};

export type HTMLNode = {
  type: string;
  attrs: Record<string, any> | null;
  children?: ParserResult[];
  noInnerParse: boolean;
  tag: HTMLTag;
  text?: string;
};

export type HTMLSelfClosingNode = {
  type: string;
  attrs: Record<string, any> | null;
  tag: string;
};

export type CustomComponentNode = {
  type: string;
  attrs: Record<string, any> | null;
  children?: ParserResult[];
  noInnerParse: boolean;
  tag: string;
  text?: string;
};

/**
 * Union of all possible parser result node types.
 */
export type ParserResult =
  | BlockQuoteNode
  | BreakLineNode
  | BreakThematicNode
  | CodeBlockNode
  | CodeFencedNode
  | CodeInlineNode
  | CustomComponentNode
  | FootnoteNode
  | FootnoteReferenceNode
  | GFMTaskNode
  | HeadingNode
  | HeadingSetextNode
  | HTMLCommentNode
  | ImageNode
  | LinkNode
  | LinkAngleBraceNode
  | LinkBareURLNode
  | OrderedListNode
  | UnorderedListNode
  | NewlineNode
  | ParagraphNode
  | ReferenceNode
  | ReferenceImageNode
  | ReferenceLinkNode
  | TableNode
  | TableSeparatorNode
  | TextNode
  | BoldTextNode
  | ItalicTextNode
  | EscapedTextNode
  | MarkedTextNode
  | StrikethroughTextNode
  | HTMLNode
  | HTMLSelfClosingNode;

// ============================================================================
// RULE TYPES
// ============================================================================

/**
 * Nested parser function type.
 */
export type NestedParser = (input: string, state: ParseState) => ParserResult[];

/**
 * Parser function type for a rule.
 */
export type Parser<ParserOutput> = (
  capture: RegExpMatchArray,
  nestedParse: NestedParser,
  state: ParseState
) => ParserOutput;

/**
 * Output function type for rendering.
 */
export type RuleOutput = (
  ast: ParserResult | ParserResult[],
  state: ParseState
) => unknown;

/**
 * Rule definition for parsing and rendering markdown.
 */
export type Rule<ParserOutput = ParserResult> = {
  /** Type of the nodes the rule renders. */
  _type: string;

  /** Scopes the rule applies in, one of the `SCOPE_*` bitmasks. */
  _scope: number;

  /**
   * ASCII characters a source must start with for the rule to be tried. Left
   * out, the rule is tried on every source.
   */
  _firstChars?: string;

  /** Matches the start of the source. */
  _match:
    | RegExp
    | ((source: string, state: ParseState) => RegExpMatchArray | null);

  /** Converts the capture to an AST node. */
  _parse: Parser<ParserOutput>;

  /** Converts the AST node to an output. Left out, it renders nothing. */
  _render?: (
    node: ParserOutput,
    render: RuleOutput,
    state: ParseState
  ) => unknown;
};

// ============================================================================
// PARSED DOCUMENT
// ============================================================================

/** Link and image definitions (`[id]: target "title"`), by identifier. */
export type MarkdownReferences = Record<
  string,
  { target: string; title?: string }
>;

/** Footnote definition (`[^id]: text`). */
export type ParsedFootnote = {
  identifier: string;
  footnote: string;
  /** Nodes of the footnote text. */
  parsedAst?: ParserResult[];
};

export type ParsedMarkdown = {
  ast: any[];
  footnotes: ParsedFootnote[];
  /**
   * Reference definitions gathered during parsing. They must be carried over to
   * the render stage, since `refLink` / `refImage` nodes only store the
   * reference id and resolve their target at render time.
   */
  references: MarkdownReferences;
  inline: boolean;
};

// ============================================================================
// OVERRIDE TYPES
// ============================================================================

/**
 * Map of tag overrides.
 */
export type ComponentOverrides<T> = {
  [tag: string]: T;
};

// ============================================================================
// COMPILER OPTIONS
// ============================================================================

/**
 * Render rule hook for custom rendering logic.
 */
export type RenderRuleHook = (
  /** Resume normal processing, call this function as a fallback */
  next: () => unknown,
  /** The current AST node */
  node: ParserResult,
  /** Use as renderChildren(node.children) for block nodes */
  renderChildren: RuleOutput,
  /** Contains key which should be supplied to the topmost element */
  state: ParseState
) => unknown;

/**
 * Options for the markdown compiler.
 * This is the framework-agnostic version of MarkdownRendererOptions.
 */
export type MarkdownOptions = {
  /**
   * Disable automatic link detection for bare URLs.
   */
  disableAutoLink?: boolean;

  /**
   * Disable parsing of raw HTML in markdown.
   */
  disableParsingRawHTML?: boolean;

  /**
   * Force ATX-compliant headings (require space after #).
   */
  enforceAtxHeadings?: boolean;

  /**
   * Force block-level output.
   */
  forceBlock?: boolean;

  /**
   * Force inline output.
   */
  forceInline?: boolean;

  /**
   * Force wrapper element even for single children.
   */
  forceWrapper?: boolean;

  /**
   * Custom render rule hook for full control over rendering.
   */
  renderRule?: RenderRuleHook;

  /**
   * Wrapper element type, or null for no wrapper.
   */
  wrapper?: HTMLTag | null;

  /**
   * Whether to preserve frontmatter.
   */
  preserveFrontmatter?: boolean;

  /**
   * Removes unsafe HTML tags (`script`, `iframe`, `style`…). Turn it on for
   * content you do not control; it does not replace a full HTML sanitizer.
   *
   * @default false
   */
  tagfilter?: boolean;
};

/**
 * Combined options including context and compiler options.
 * Used by framework adapters.
 */
export type CompileOptions<T = any> = MarkdownOptions & {
  /** Component components */
  components?: ComponentOverrides<T>;
  /** Custom named codes to unicode mappings */
  namedCodesToUnicode?: Record<string, string>;
  /** Custom sanitizer function */
  sanitizer?: (value: string, tag: HTMLTag, attribute: string) => string | null;
  /** Custom slugify function */
  slugify?: (input: string, defaultFn: (input: string) => string) => string;
};
