import MagicString, { type SourceMap } from 'magic-string';

/** Name the rewritten `href` values call, imported in the frontmatter. */
export const LOCALIZE_ANCHOR_HREF_NAME = '__intlayerLocalizeAnchorHref';

const RUNTIME_IMPORT = `import { localizeAnchorHref as ${LOCALIZE_ANCHOR_HREF_NAME} } from 'astro-intlayer/navigation/runtime';`;

/** Value of an attribute, as written in the template. */
type AttributeValue = {
  /** Offset after its last character. */
  end: number;
  /** JavaScript expression evaluating to the value. */
  expression: string;
  /** The value itself, when it is written as text. */
  text?: string;
};

/** Attribute of an opening tag. Spread attributes have no name. */
type TagAttribute = {
  name: string;
  start: number;
  end: number;
  value?: AttributeValue;
  /** `{href}`: the attribute and its value are the variable of that name. */
  isShorthand?: boolean;
};

const WHITESPACE_PATTERN = /\s/;
const ATTRIBUTE_NAME_PATTERN = /[^\s"'<>/=`{}]+/y;
const UNQUOTED_VALUE_PATTERN = /[^\s"'<>=`]+/y;
const CHARACTER_REFERENCE_PATTERN = /&(?:#\d+|#x[\da-f]+|\w+);/i;

const skipWhitespace = (source: string, index: number): number => {
  let next = index;

  while (WHITESPACE_PATTERN.test(source.charAt(next))) next += 1;

  return next;
};

/**
 * Offset after the JavaScript string or template literal whose quote is at
 * `start`, or `-1` when it is not closed.
 */
const skipStringLiteral = (source: string, start: number): number => {
  const quote = source[start];
  let index = start + 1;

  while (index < source.length) {
    const character = source[index];

    if (character === '\\') {
      index += 2;
    } else if (character === quote) {
      return index + 1;
    } else if (
      quote === '`' &&
      character === '$' &&
      source[index + 1] === '{'
    ) {
      index = skipBraces(source, index + 1);

      if (index < 0) return -1;
    } else {
      index += 1;
    }
  }

  return -1;
};

/**
 * Offset after the `}` closing the `{` at `start`, past the strings and
 * comments of the expression, or `-1` when it is not closed.
 */
const skipBraces = (source: string, start: number): number => {
  let depth = 0;
  let index = start;

  while (index < source.length) {
    const character = source[index];
    const nextCharacter = source[index + 1];

    if (character === '"' || character === "'" || character === '`') {
      index = skipStringLiteral(source, index);

      if (index < 0) return -1;

      continue;
    }

    if (character === '/' && (nextCharacter === '/' || nextCharacter === '*')) {
      const commentEnd =
        nextCharacter === '/'
          ? source.indexOf('\n', index)
          : source.indexOf('*/', index + 2) + 1;

      if (commentEnd <= 0) return -1;

      index = commentEnd + 1;
      continue;
    }

    if (character === '{') depth += 1;

    if (character === '}') {
      depth -= 1;

      if (depth === 0) return index + 1;
    }

    index += 1;
  }

  return -1;
};

/** The value starting at `start`: quoted, `{expression}`, template literal or bare. */
const scanAttributeValue = (
  source: string,
  start: number
): AttributeValue | undefined => {
  const character = source[start];

  if (character === '"' || character === "'") {
    const close = source.indexOf(character, start + 1);

    if (close < 0) return undefined;

    const text = source.slice(start + 1, close);

    return { end: close + 1, expression: JSON.stringify(text), text };
  }

  if (character === '{') {
    const end = skipBraces(source, start);
    const expression = source.slice(start + 1, end - 1);

    return end < 0 || expression.trim() === ''
      ? undefined
      : { end, expression: `(${expression})` };
  }

  if (character === '`') {
    const end = skipStringLiteral(source, start);

    return end < 0 ? undefined : { end, expression: source.slice(start, end) };
  }

  UNQUOTED_VALUE_PATTERN.lastIndex = start;
  const text = UNQUOTED_VALUE_PATTERN.exec(source)?.[0];

  return text
    ? { end: start + text.length, expression: JSON.stringify(text), text }
    : undefined;
};

/**
 * Attributes of the opening tag starting at `tagStart` (`<a …>`), or
 * `undefined` when it cannot be read.
 */
const scanOpeningTag = (
  source: string,
  tagStart: number
): TagAttribute[] | undefined => {
  const attributes: TagAttribute[] = [];
  let index = tagStart + 2;

  while (index < source.length) {
    index = skipWhitespace(source, index);

    const character = source[index];

    if (character === '>' || (character === '/' && source[index + 1] === '>')) {
      return attributes;
    }

    // `{...attributes}` or `{href}`
    if (character === '{') {
      const end = skipBraces(source, index);

      if (end < 0) return undefined;

      const content = source.slice(index + 1, end - 1).trim();
      const isSpread = content.startsWith('...');

      attributes.push({
        name: isSpread ? '' : content,
        start: index,
        end,
        ...(isSpread
          ? {}
          : { value: { end, expression: content }, isShorthand: true }),
      });
      index = end;
      continue;
    }

    ATTRIBUTE_NAME_PATTERN.lastIndex = index;
    const name = ATTRIBUTE_NAME_PATTERN.exec(source)?.[0];

    if (!name) return undefined;

    const start = index;
    const equalSign = skipWhitespace(source, index + name.length);

    if (source[equalSign] !== '=') {
      attributes.push({ name, start, end: index + name.length });
      index += name.length;
      continue;
    }

    const value = scanAttributeValue(
      source,
      skipWhitespace(source, equalSign + 1)
    );

    if (!value) return undefined;

    attributes.push({ name, start, end: value.end, value });
    index = value.end;
  }

  return undefined;
};

const findAttribute = (
  attributes: readonly TagAttribute[],
  name: string
): TagAttribute | undefined =>
  attributes.find((attribute) => attribute.name.toLowerCase() === name);

/**
 * Expression giving the destination of `href`, or `undefined` when there is
 * nothing to localize: a written value other than an absolute path (`#faq`,
 * `https://…`, `mailto:`), or one holding character references Astro would
 * escape again once computed.
 */
const getHrefExpression = (href: TagAttribute): string | undefined => {
  const { value } = href;

  if (!value) return undefined;

  if (value.text === undefined) return value.expression;

  const text = value.text.replaceAll('&amp;', '&');

  if (
    !text.startsWith('/') ||
    text.startsWith('//') ||
    CHARACTER_REFERENCE_PATTERN.test(text)
  ) {
    return undefined;
  }

  return JSON.stringify(text);
};

/** Result of {@link localizeAnchors}. */
export type LocalizedAnchors = {
  code: string;
  map: SourceMap;
};

/**
 * Rewrites the `href` of the `<a>` elements of an `.astro` source, starting
 * at `anchorStarts`, to localize their destination when the page renders:
 * `<a href="/about">` → `<a href={localizeAnchorHref("/about")}>`.
 *
 * An `hreflang` attribute names the locale to link to, so links to another
 * language keep it. Links with `download` and written values other than
 * absolute paths are kept.
 *
 * @returns `undefined` when no `href` was rewritten.
 */
export const localizeAnchors = (
  source: string,
  anchorStarts: readonly number[],
  fileName?: string
): LocalizedAnchors | undefined => {
  const magicString = new MagicString(source);
  // An `<a>` written inside a rewritten `href` expression is left to it
  let rewrittenEnd = -1;

  for (const anchorStart of [...anchorStarts].sort(
    (first, second) => first - second
  )) {
    if (anchorStart < rewrittenEnd) continue;

    const attributes = scanOpeningTag(source, anchorStart);

    if (!attributes || findAttribute(attributes, 'download')) continue;

    const href = findAttribute(attributes, 'href');
    const hrefExpression = href && getHrefExpression(href);

    if (!href || !hrefExpression) continue;

    const hreflangExpression = findAttribute(attributes, 'hreflang')?.value
      ?.expression;
    const localizeArguments = hreflangExpression
      ? `${hrefExpression}, ${hreflangExpression}`
      : hrefExpression;

    magicString.overwrite(
      href.start,
      href.end,
      `href={${LOCALIZE_ANCHOR_HREF_NAME}(${localizeArguments})}`
    );
    rewrittenEnd = href.end;
  }

  if (rewrittenEnd < 0) return undefined;

  const frontmatterOpening = /^\s*---[ \t]*\r?\n/.exec(source);

  if (!frontmatterOpening) {
    magicString.prepend(`---\n${RUNTIME_IMPORT}\n---\n`);
  } else if (
    /^---[ \t]*(?:\r?\n|$)/.test(source.slice(frontmatterOpening[0].length))
  ) {
    // Empty frontmatter
    magicString.appendLeft(frontmatterOpening[0].length, `${RUNTIME_IMPORT}\n`);
  } else {
    // On the first line of the frontmatter, so the template keeps its line
    // numbers (Astro writes them in `data-astro-source-loc`)
    magicString.appendLeft(frontmatterOpening[0].length, `${RUNTIME_IMPORT} `);
  }

  return {
    code: magicString.toString(),
    map: magicString.generateMap({
      hires: true,
      includeContent: true,
      source: fileName,
    }),
  };
};
