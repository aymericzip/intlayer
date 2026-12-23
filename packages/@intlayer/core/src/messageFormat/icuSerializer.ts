import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import type { Plugins } from '../interpreter';
import { DEFAULT_PLURAL_VARIABLE } from '../transpiler/plural/plural';
import { isMessageNode } from './compositeMessage';
import {
  convertFromIntlayer,
  getNodeCases,
  type JsonValue,
  toCaseText,
} from './messageNodes';

/** Options of `intlayerToICUFormatter`. */
export type IntlayerToICUOptions = {
  /**
   * Whether the plain strings are texts, whose syntax characters are quoted.
   * By default they may already be ICU messages, and are kept as is.
   */
  shouldEscapeText?: boolean;
  /**
   * Whether the tags of a text are quoted, for the libraries parsing them.
   * Default: `false`.
   */
  shouldEscapeTags?: boolean;
};

/** Where a message is written, which changes how its text is. */
type MessageContext = IntlayerToICUOptions & {
  /** Variable of the enclosing plural, which reads `#`. */
  pluralVariable?: string;
  /**
   * Whether the message is a case of a select. There, `#` is the number for
   * some libraries and a character for the others (ICU, formatjs): the
   * variable is written by its name.
   */
  isSelectCase?: boolean;
  /** Whether syntax follows the message: the `}` of a case, or an argument. */
  isFollowed?: boolean;
  /** Variable of the enumerations that declare none. */
  enumerationVariable: string;
  /** Writers of the nodes ICU has no syntax for. */
  extraPlugins: Plugins[];
};

/** Variables, formatted arguments, tags, and the characters that may quote. */
const TEXT_TOKEN_PATTERN =
  /\{\{\s*([^{}\s]+)\s*\}\}|\{\s*[\w.]+\s*,\s*\w+\s*(?:,[^{}]*)?\}|<(?=[a-zA-Z/])|[{}#']/g;

/**
 * Converts Intlayer text to ICU text:
 * - `{{name}}` → `{name}`, or `#` for the variable of the plural
 * - formatted arguments `{value, number, percent}` are kept as is
 * - any other `{` / `}` is a literal and gets quoted (`'{'`), like a `#` in a
 *   plural, and the `<` of a tag when `shouldEscapeTags` is set
 * - an apostrophe that would quote what follows is doubled
 */
const textToICU = (
  text: string,
  { shouldEscapeTags, pluralVariable, isSelectCase, isFollowed }: MessageContext
): string => {
  let message = '';
  let quoted = '';
  let lastIndex = 0;

  /** Closes the quoted run: characters side by side share their quotes. */
  const closeQuote = (): void => {
    if (quoted) message += `'${quoted}'`;
    quoted = '';
  };

  for (const match of text.matchAll(TEXT_TOKEN_PATTERN)) {
    const [token, variableName] = match;

    if (match.index > lastIndex) {
      closeQuote();
      message += text.slice(lastIndex, match.index);
    }
    lastIndex = match.index + token.length;

    if (token === "'") {
      if (quoted) {
        quoted += "''";
        continue;
      }

      const nextCharacter = text[lastIndex];
      const isQuoting =
        nextCharacter === undefined
          ? isFollowed
          : "'{}<>".includes(nextCharacter) ||
            (nextCharacter === '#' && pluralVariable !== undefined);

      message += isQuoting ? "''" : "'";
    } else if (
      token === '{' ||
      token === '}' ||
      (token === '#' && pluralVariable !== undefined) ||
      (token === '<' && shouldEscapeTags)
    ) {
      quoted += token;
    } else {
      closeQuote();
      message +=
        variableName === undefined
          ? token
          : variableName === pluralVariable && !isSelectCase
            ? '#'
            : `{${variableName}}`;
    }
  }

  closeQuote();

  return message + text.slice(lastIndex);
};

/** Unwraps the `{{var}}` of a string that may already be an ICU message. */
const messageToICU = (
  message: string,
  { pluralVariable, isSelectCase }: MessageContext
): string => {
  const icuMessage = message.replace(
    /\{\{([^{}]+)\}\}/g,
    (_, variableName: string) => `{${variableName.trim()}}`
  );

  return pluralVariable === undefined || isSelectCase
    ? icuMessage
    : icuMessage.replaceAll(`{${pluralVariable}}`, '#');
};

const FALLBACK_KEYS: readonly string[] = ['fallback', 'other'];

/** ICU requires a catch-all case, that it names `other`. */
const toOtherKey = (key: string): string =>
  key === 'fallback' ? 'other' : key;

/** ICU plural key of an enumeration key: exact count, range or category. */
const toPluralKey = (key: string): string => {
  if (key === '<=3') return 'few';
  if (key === '>=4') return 'many';
  if (/^\d+$/.test(key)) return `=${key}`;

  return PLURAL_CATEGORIES.includes(key) ? key : 'other';
};

const PLURAL_CATEGORIES: readonly string[] = [
  'zero',
  'one',
  'two',
  'few',
  'many',
];

const isPluralKey = (key: string): boolean =>
  PLURAL_CATEGORIES.includes(key) ||
  FALLBACK_KEYS.includes(key) ||
  key === '<=3' ||
  key === '>=4' ||
  /^[<>=]?\d+(?:\.\d+)?$/.test(key);

/** Writes `{name, type, key {…} other {…}}`. */
const writeBranches = (
  variableName: string,
  type: 'plural' | 'select' | 'selectordinal',
  cases: [string, unknown][],
  getKey: (key: string) => string,
  context: MessageContext
): string => {
  const caseContext: MessageContext = {
    ...context,
    isFollowed: true,
    isSelectCase: type === 'select',
    pluralVariable: type === 'select' ? context.pluralVariable : variableName,
  };
  const branches = cases.map(
    ([key, value]) =>
      `${getKey(key)} {${toCaseText(serialize(value, caseContext))}}`
  );

  return `{${variableName}, ${type}, ${branches.join(' ')}}`;
};

/** Cases of a select, the catch-all one last. */
const sortFallbackLast = (cases: [string, unknown][]): [string, unknown][] => [
  ...cases.filter(([key]) => !FALLBACK_KEYS.includes(key)),
  ...cases.filter(([key]) => FALLBACK_KEYS.includes(key)),
];

/** Variable an enumeration selects on, read from its fallback by default. */
const getEnumerationVariable = (
  declaredVariable: unknown,
  cases: [string, unknown][],
  context: MessageContext
): string => {
  if (typeof declaredVariable === 'string' && declaredVariable) {
    return declaredVariable;
  }

  const [, fallback] =
    cases.find(([key]) => key === 'fallback') ??
    cases.find(([key]) => key === 'other') ??
    cases[0] ??
    [];
  const message = serialize(fallback, {
    ...context,
    pluralVariable: undefined,
  });

  return (
    (typeof message === 'string' && message.match(/\{(\w+)\}(?!,)/)?.[1]) ||
    context.enumerationVariable
  );
};

const writeEnumeration = (node: object, context: MessageContext): string => {
  const options = NodeTypes.getNodeContent(
    node,
    NodeTypes.ENUMERATION
  ) as Record<string, unknown>;
  const cases = getNodeCases(options);
  const variableName = getEnumerationVariable(
    options.__intlayer_icu_var,
    cases,
    context
  );

  if (options.__intlayer_icu_ordinal === true) {
    return writeBranches(
      variableName,
      'selectordinal',
      cases,
      (key) => (/^\d+$/.test(key) ? `=${key}` : toOtherKey(key)),
      context
    );
  }

  return cases.every(([key]) => isPluralKey(key))
    ? writeBranches(variableName, 'plural', cases, toPluralKey, context)
    : writeBranches(
        variableName,
        'select',
        sortFallbackLast(cases),
        toOtherKey,
        context
      );
};

const writeNode = (node: object, context: MessageContext): unknown => {
  // Segments of a message: all but the last are followed by another
  if (Array.isArray(node)) {
    return node
      .map((item, index) =>
        serialize(item, {
          ...context,
          isFollowed: context.isFollowed || index < node.length - 1,
        })
      )
      .join('');
  }

  const nodeType = NodeTypes.getContentNodeType(node)!;
  const content: unknown = NodeTypes.getNodeContent(node, nodeType);

  switch (nodeType) {
    case NodeTypes.PLURAL:
      return writeBranches(
        NodeTypes.getNodeAttribute<string>(node, 'variable') ??
          DEFAULT_PLURAL_VARIABLE,
        'plural',
        getNodeCases(content),
        (key) => key,
        context
      );
    case NodeTypes.ENUMERATION:
      return writeEnumeration(node, context);
    case NodeTypes.GENDER:
    case NodeTypes.SELECT:
      return writeBranches(
        nodeType === NodeTypes.GENDER
          ? 'gender'
          : NodeTypes.getNodeAttribute<string>(node, 'variable') || 'value',
        'select',
        sortFallbackLast(getNodeCases(content)),
        toOtherKey,
        context
      );
    default:
      // The tags of an `html` node are syntax. ICU has no Markdown type: the
      // source is stored, to render on demand
      return typeof content === 'string'
        ? textToICU(content, {
            ...context,
            shouldEscapeTags:
              context.shouldEscapeTags && nodeType !== NodeTypes.HTML,
          })
        : serialize(content, context);
  }
};

const serialize = (content: unknown, context: MessageContext): JsonValue =>
  convertFromIntlayer(content, [
    {
      id: 'icu',
      canHandle: (node) => typeof node === 'string' || isMessageNode(node),
      transform: (node: string | object) => {
        if (typeof node !== 'string') return writeNode(node, context);

        return context.shouldEscapeText
          ? textToICU(node, context)
          : messageToICU(node, context);
      },
    },
    ...context.extraPlugins,
  ]);

/**
 * Converts Intlayer content to ICU messages, for a syntax built on it.
 *
 * @param enumerationVariable - Variable of the enumerations declaring none.
 * @param extraPlugins - Writers of the nodes ICU has no syntax for.
 */
export const serializeICU = (
  content: unknown,
  enumerationVariable: string,
  extraPlugins: Plugins[] = [],
  options: IntlayerToICUOptions = {}
): JsonValue =>
  serialize(content, { ...options, enumerationVariable, extraPlugins });

/**
 * Converts Intlayer content to ICU messages.
 *
 * @example
 * intlayerToICUFormatter(plural({ one: '{{count}} item', other: '{{count}} items' }));
 * // '{count, plural, one {# item} other {# items}}'
 */
export const intlayerToICUFormatter = (
  message: Dictionary['content'],
  options: IntlayerToICUOptions = {}
): JsonValue => serializeICU(message, 'n', [], options);
