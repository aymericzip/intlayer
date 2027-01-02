import type {
  MarkdownContext,
  MarkdownOptions,
  MarkdownReferences,
  ParsedFootnote,
} from './types';
import {
  cx,
  sanitizer as defaultSanitizer,
  slugify as defaultSlugify,
  get,
} from './utils';

/**
 * Everything the rules read about the document being parsed or rendered.
 *
 * The rules are static: they reach the runtime, the components and the options
 * through {@link getDocument}. One rule set then serves every document, where
 * closing over those values meant building 33 rules again for each new
 * `components` object, which a provider creates on every render.
 */
export type MarkdownDocument = {
  ctx: MarkdownContext<any>;
  options: MarkdownOptions;
  footnotes: ParsedFootnote[];
  references: MarkdownReferences;
  /** Slug of the first heading: most short documents have a single one. */
  firstSlug?: string;
  /** Number of headings already given each slug, from the second heading. */
  slugCounts?: Map<string, number>;
};

export const createDocument = (
  ctx: MarkdownContext<any>,
  options: MarkdownOptions
): MarkdownDocument => ({
  ctx,
  options,
  footnotes: [],
  references: {},
});

let currentDocument: MarkdownDocument;

export const getDocument = (): MarkdownDocument => currentDocument;

/**
 * Runs `operation` with `document` as the current one, then restores the
 * previous one: a component may compile markdown of its own while rendering.
 */
export const runInDocument = <Result>(
  document: MarkdownDocument,
  operation: () => Result
): Result => {
  const previousDocument = currentDocument;
  currentDocument = document;

  try {
    return operation();
  } finally {
    currentDocument = previousDocument;
  }
};

/** Slugifies with the function of the context, or the built-in one. */
export const slugifyText = (text: string): string => {
  const { slugify } = currentDocument.ctx;

  return slugify ? slugify(text, defaultSlugify) : defaultSlugify(text);
};

/** Sanitizes with the function of the context, or the built-in one. */
export const sanitizeUrl = (
  url: string,
  tag: string,
  attribute: string
): string | null =>
  (currentDocument.ctx.sanitizer ?? defaultSanitizer)(url, tag, attribute);

/**
 * Text as the runtime inserts it: escaped by those writing HTML strings.
 *
 * @param isLiteral - Whether the entities of the text are not to be decoded.
 */
export const renderText = (text: string, isLiteral = false): string =>
  currentDocument.ctx.runtime.escapeText?.(text, isLiteral) ?? text;

/** Components found for each tag, per `components` object. */
const resolvedComponents = new WeakMap<object, Map<string, unknown>>();

/**
 * Component overriding a tag: by exact name, by path (`Ui.Box`), then ignoring
 * the case. The tag itself when nothing overrides it.
 */
const resolveTag = (tag: string): unknown => {
  const { components } = currentDocument.ctx;

  if (!components) return tag;

  let resolved = resolvedComponents.get(components);

  if (!resolved) {
    resolved = new Map();
    resolvedComponents.set(components, resolved);
  }

  let component = resolved.get(tag);

  if (component === undefined) {
    component = get(components, tag);

    if (!component) {
      const lowercaseTag = tag.toLowerCase();

      for (const name in components) {
        if (name.length === tag.length && name.toLowerCase() === lowercaseTag) {
          component = components[name];
          break;
        }
      }
    }

    component ||= tag;
    resolved.set(tag, component);
  }

  return component;
};

/** Elements dropped by the `tagfilter` option. */
const FILTERED_TAG_R =
  /^(?:title|textarea|style|xmp|iframe|noembed|noframes|script|plaintext)$/i;

/**
 * Elements `tagfilter` drops besides, unless a component overrides them: they
 * load or embed a document, redirect the page, change the target of its links
 * or send its forms elsewhere.
 */
const FILTERED_NATIVE_TAG_R =
  /^(?:animate|animateMotion|animateTransform|base|embed|form|link|meta|object|set)$/i;

/**
 * Drops the empty props and folds `class` into `className`, keeping the order
 * of the props. Returns `props` itself when there is nothing to change: rules
 * build a fresh object per element, so it is safe to reuse.
 */
export const cleanProps = (props: Record<string, any>): Record<string, any> => {
  let isClean = !('class' in props);

  for (const name in props) {
    if (props[name] === undefined || props[name] === null) isClean = false;
  }

  if (isClean) return props;

  const cleanedProps: Record<string, any> = {};

  for (const name in props) {
    const value = props[name];

    if (value === undefined || value === null) continue;

    if (name !== 'className' && name !== 'class') {
      cleanedProps[name] = value;
      continue;
    }

    const className = cx(props.className, props.class);

    if (className) cleanedProps.className = className;
  }

  return cleanedProps;
};

/**
 * Creates an element with the runtime and the components of the document. Props
 * that may be empty or hold a `class` go through `cleanProps` first.
 */
export const createElement = (
  tag: any,
  props: Record<string, any> | null,
  ...children: unknown[]
): unknown => {
  const {
    ctx: { runtime },
    options,
  } = currentDocument;
  let elementProps = props ?? {};

  if (typeof tag !== 'string') {
    return runtime.createElement(tag, elementProps, ...children);
  }

  if (options.tagfilter && FILTERED_TAG_R.test(tag)) return null;

  const component = resolveTag(tag);

  if (
    options.tagfilter &&
    typeof component === 'string' &&
    FILTERED_NATIVE_TAG_R.test(component)
  )
    return null;

  if (runtime.normalizeProps) {
    elementProps = runtime.normalizeProps(tag, elementProps);
  }

  return runtime.createElement(component, elementProps, ...children);
};
