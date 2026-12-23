import type { Dictionary } from '@intlayer/types/dictionary';
import { enu, gender, html, insert, plural, select } from '../transpiler';
import type { GenderContentStates } from '../transpiler/gender/gender';
import {
  DEFAULT_PLURAL_VARIABLE,
  type PluralContentState,
} from '../transpiler/plural/plural';
import {
  convertToIntlayer,
  HTML_TAG_PATTERN,
  type JsonValue,
} from './messageNodes';

/** Cases of a branching argument, by their ICU key (`=0`, `one`, `other`…). */
type ICUCases = Record<string, ICUNode[]>;

/** Argument types that hold cases. */
type ICUBranchingType = 'plural' | 'select' | 'selectordinal';

type ICUNode =
  | string
  /** `{name}` or `{value, number, percent}`, already in the Intlayer form. */
  | { type: 'argument'; placeholder: string }
  | { type: ICUBranchingType; name: string; cases: ICUCases };

const BRANCHING_TYPES: readonly string[] = [
  'plural',
  'select',
  'selectordinal',
] satisfies ICUBranchingType[];

const isBranchingType = (type: string): type is ICUBranchingType =>
  BRANCHING_TYPES.includes(type);

/** Stand for the quoted `<` and `#` while a message is parsed. */
const LESS_THAN_PLACEHOLDER = '\uE000';
const HASH_PLACEHOLDER = '\uE001';

/**
 * Quoted text holding only syntax characters: `'{'`, `'<'`, `'##'`. An
 * apostrophe before `<` or `#` quotes nothing else, as in `l'<b>eau</b>`:
 * the libraries that parse no tags read it as an apostrophe.
 */
const QUOTED_SYNTAX_PATTERN = /'((?:[{}<>#]|'')+)'(?!')/y;

const WHITESPACE_PATTERN = /\s/;

/**
 * Parses an ICU message. `#` is replaced by the variable of its plural, in the
 * selects of its cases too.
 *
 * @throws {Error} When the message is malformed, or uses `offset:`.
 */
const parseICU = (message: string): ICUNode[] => {
  let index = 0;

  const skipWhitespace = (): void => {
    while (
      index < message.length &&
      WHITESPACE_PATTERN.test(message.charAt(index))
    ) {
      index++;
    }
  };

  /** Text up to one of the delimiters, trimmed. */
  const readUntil = (delimiters: string): string => {
    const start = index;

    while (
      index < message.length &&
      !delimiters.includes(message.charAt(index))
    ) {
      index++;
    }
    if (index >= message.length) throw new Error('Unclosed argument');

    return message.slice(start, index).trim();
  };

  /** Literal text starting at an apostrophe. */
  const readApostrophe = (isInPlural: boolean): string => {
    if (message[index + 1] === "'") {
      index += 2;
      return "'";
    }

    const quotedCharacter = message[index + 1];
    const isBrace = quotedCharacter === '{' || quotedCharacter === '}';

    QUOTED_SYNTAX_PATTERN.lastIndex = index;

    if (
      !isBrace &&
      ((quotedCharacter === '#' && !isInPlural) ||
        !QUOTED_SYNTAX_PATTERN.test(message))
    ) {
      index++;
      return "'";
    }

    let literal = '';
    index++;

    // An unterminated quote runs up to the end of the message
    while (index < message.length) {
      const character = message.charAt(index++);

      if (character === "'") {
        // `''` inside a quoted literal is an apostrophe
        if (message[index] !== "'") break;
        index++;
      }

      literal +=
        character === '<'
          ? LESS_THAN_PLACEHOLDER
          : character === '#' && isInPlural
            ? HASH_PLACEHOLDER
            : character;
    }

    return literal;
  };

  const parseNodes = (isCase: boolean, pluralVariable?: string): ICUNode[] => {
    const nodes: ICUNode[] = [];
    let currentText = '';

    while (index < message.length) {
      const character = message.charAt(index);

      // Outside a case, a stray `}` is a text
      if (character === '}' && isCase) break;

      if (character === '{') {
        if (currentText) nodes.push(currentText);
        currentText = '';
        index++;
        nodes.push(parseArgument(pluralVariable));
      } else if (character === "'") {
        currentText += readApostrophe(pluralVariable !== undefined);
      } else {
        currentText +=
          character === '#' && pluralVariable !== undefined
            ? `{{${pluralVariable}}}`
            : character;
        index++;
      }
    }

    if (currentText) nodes.push(currentText);

    return nodes;
  };

  const parseCases = (pluralVariable?: string): ICUCases => {
    const cases: ICUCases = {};

    skipWhitespace();

    while (index < message.length && message[index] !== '}') {
      const keyStart = index;

      while (
        index < message.length &&
        message[index] !== '{' &&
        !WHITESPACE_PATTERN.test(message.charAt(index))
      ) {
        index++;
      }

      const key = message.slice(keyStart, index);

      skipWhitespace();

      // Reached by `offset:1 one {…}` too, which no node can express: the
      // message is kept as it is
      if (message[index] !== '{') throw new Error('Expected { after a case');
      index++;

      cases[key] = parseNodes(true, pluralVariable);

      if (message[index] !== '}') throw new Error('Expected } after a case');
      index++;

      skipWhitespace();
    }

    index++; // closing `}` of the argument

    return cases;
  };

  /** Parses an argument, from the character after its `{`. */
  const parseArgument = (pluralVariable?: string): ICUNode => {
    const name = readUntil(',}');

    if (!name) throw new Error('Expected an argument name');

    if (message[index++] === '}') {
      return { type: 'argument', placeholder: `{{${name}}}` };
    }

    const type = readUntil(',}');

    if (message[index++] === '}') {
      return { type: 'argument', placeholder: `{${name}, ${type}}` };
    }

    if (isBranchingType(type)) {
      return {
        type,
        name,
        // A nested plural has its own `#`
        cases: parseCases(type === 'select' ? pluralVariable : name),
      };
    }

    const style = readUntil('}');
    index++;

    return {
      type: 'argument',
      placeholder: `{${name}, ${type}${style ? `, ${style}` : ''}}`,
    };
  };

  return parseNodes(false);
};

/**
 * Whether a text holds a `{` / `}` that is not part of a `{{var}}` insertion,
 * i.e. a brace that was quoted in the source ICU message.
 */
const hasLiteralBrace = (text: string): boolean =>
  /[{}]/.test(text.replace(/\{\{[^{}]+\}\}/g, ''));

/** Intlayer content of a text: `html` with tags, `insert` with variables. */
const textToIntlayer = (text: string, hasVariable: boolean): unknown => {
  const literalText = text
    .replaceAll(LESS_THAN_PLACEHOLDER, '<')
    .replaceAll(HASH_PLACEHOLDER, '#');

  if (HTML_TAG_PATTERN.test(text)) return html(literalText);

  // A plain string is emitted back verbatim, so a literal brace or `#` needs
  // an `insert()` node to be re-quoted on the way back to ICU
  return hasVariable ||
    text.includes(HASH_PLACEHOLDER) ||
    hasLiteralBrace(literalText)
    ? insert(literalText)
    : literalText;
};

const mapCases = (
  cases: ICUCases,
  getKey: (key: string) => string
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(cases).map(([key, nodes]) => [
      getKey(key),
      nodesToIntlayer(nodes),
    ])
  );

/** ICU names its catch-all case `other`; intlayer names it `fallback`. */
const toFallbackKey = (key: string): string =>
  key === 'other' ? 'fallback' : key;

const GENDER_KEYS: readonly string[] = ['male', 'female', 'fallback'];

const branchingNodeToIntlayer = ({
  type,
  name,
  cases,
}: Exclude<ICUNode, string | { type: 'argument' }>): unknown => {
  if (type === 'plural') {
    // CLDR categories and exact `=N` keys are kept as they are: the plural
    // node picks `=N` first, then the category of the locale
    return plural(
      mapCases(cases, (key) => key) as PluralContentState<unknown>,
      name === DEFAULT_PLURAL_VARIABLE ? undefined : { variable: name }
    );
  }

  if (type === 'selectordinal') {
    // Stored as an enumeration with the ordinal marker: exact matches keep
    // numeric keys, CLDR ordinal categories keep their names, and the runtime
    // selects via `Intl.PluralRules(locale, { type: 'ordinal' })`
    const options: Record<string, unknown> = {
      ...mapCases(cases, (key) =>
        key.startsWith('=') ? key.slice(1) : toFallbackKey(key)
      ),
      __intlayer_icu_var: name,
      __intlayer_icu_ordinal: true,
    };

    return enu(options);
  }

  const options = mapCases(cases, toFallbackKey);
  const keys = Object.keys(options);

  // A `gender` node always selects on `gender`, so only a select on that
  // variable, with gender keys only, can become one without loss
  const isGender =
    name === 'gender' &&
    keys.some((key) => key === 'male' || key === 'female') &&
    keys.every((key) => GENDER_KEYS.includes(key));

  return isGender
    ? gender(options as GenderContentStates<unknown>)
    : select(options, name);
};

const nodesToIntlayer = (nodes: ICUNode[]): unknown => {
  let text = '';
  let hasVariable = false;

  for (const node of nodes) {
    if (typeof node === 'string') {
      text += node;
    } else if (node.type === 'argument') {
      text += node.placeholder;
      hasVariable = true;
    } else {
      // Around a branching node, each segment is an item of the message
      return nodes.length === 1
        ? branchingNodeToIntlayer(node)
        : nodes.map((segment) => nodesToIntlayer([segment]));
    }
  }

  return textToIntlayer(text, hasVariable);
};

/** Whether a string holds ICU syntax: the others are texts, kept as is. */
const hasICUSyntax = (message: string): boolean =>
  message.includes('{') ||
  message.includes("''") ||
  message.includes("'<'") ||
  message.includes("'}") ||
  HTML_TAG_PATTERN.test(message);

/**
 * Converts ICU messages to Intlayer content. A malformed message is kept as
 * a text.
 *
 * @example
 * icuToIntlayerFormatter('{count, plural, one {# item} other {# items}}');
 * // plural({ one: '{{count}} item', other: '{{count}} items' })
 */
export const icuToIntlayerFormatter = (
  message: Dictionary['content']
): JsonValue =>
  convertToIntlayer(message, {
    id: 'icu',
    canHandle: (node) => typeof node === 'string' && hasICUSyntax(node),
    transform: (node: string) => {
      try {
        return nodesToIntlayer(parseICU(node));
      } catch {
        return node;
      }
    },
  });
