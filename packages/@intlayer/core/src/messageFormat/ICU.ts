import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import { deepTransformNode } from '../interpreter';
import { enu, gender, html, insert, plural, select } from '../transpiler';
import type { GenderContentStates } from '../transpiler/gender/gender';
import { DEFAULT_PLURAL_VARIABLE } from '../transpiler/plural/plural';
import { isCompositeMessage } from './compositeMessage';

/**
 * ICU MessageFormat Converter
 *
 * This module converts between ICU MessageFormat and Intlayer's internal format.
 *
 * IMPORTANT: Two different formats are used:
 *
 * 1. ICU MessageFormat (external format):
 *    - Simple variables: {name}
 *    - Formatted variables: {amount, number, currency}
 *    - Plural: {count, plural, =0 {none} other {# items}}
 *    - Select: {gender, select, male {He} female {She} other {They}}
 *
 * 2. Intlayer Internal Format:
 *    - Simple variables: {{name}}  (double braces for clarity and to distinguish from literal text)
 *    - Formatted variables: {amount, number, currency}  (keeps ICU format)
 *    - Plural: enu({ 0: 'none', fallback: '{{count}} items' })
 *    - Select/Gender: gender({ male: 'He', female: 'She', fallback: 'They' })
 *
 * Conversion flow:
 * - ICU → Intlayer: {name} → {{name}}
 * - Intlayer → ICU: {{name}} → {name}
 *
 * The double braces in Intlayer format serve to:
 * - Distinguish variables from literal text containing braces
 * - Work with getInsertion() runtime function which expects {{var}} patterns
 * - Provide clear visual distinction in content dictionaries
 */

// Types for our AST
type ICUNode =
  | string
  | {
      type: 'argument';
      name: string;
      format?: { type: string; style?: string };
    }
  | { type: 'plural'; name: string; options: Record<string, ICUNode[]> }
  | { type: 'select'; name: string; options: Record<string, ICUNode[]> }
  | {
      type: 'selectordinal';
      name: string;
      options: Record<string, ICUNode[]>;
    };

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/** Characters an ICU apostrophe can quote to make them literal. */
const QUOTABLE_SYNTAX_CHARACTERS = ['{', '}'];

/** ICU plural categories (CLDR) and the enumeration key each maps to. */
const PLURAL_CATEGORY_TO_ENUMERATION_KEY: Record<string, string> = {
  one: '1',
  two: '2',
  few: '<=3',
  many: '>=4',
  other: 'fallback',
};

/** Spelling of `<` and `#` as literals, as `intlayerTextToIcu` writes them. */
const QUOTED_LESS_THAN = "'<'";
const QUOTED_HASH = "'#'";

/** Stand for the literals while a message is parsed: they are not syntax. */
const LESS_THAN_PLACEHOLDER = '\uE000';
const HASH_PLACEHOLDER = '\uE001';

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

/**
 * Converts Intlayer text to ICU text:
 * - `{{name}}` → `{name}`
 * - formatted arguments `{value, number, percent}` are kept as is
 * - any other `{` / `}` is a literal and gets quoted (`'{'`)
 * - so does the `<` of a tag when `shouldEscapeTags` is set
 */
const intlayerTextToIcu = (text: string, shouldEscapeTags = false): string => {
  const tokenPattern =
    /\{\{\s*([^{}\s]+?)\s*\}\}|\{\s*[\w.]+\s*,\s*\w+\s*(?:,[^{}]*)?\}|'(?=[{}<>])|[{}]|<(?=[a-zA-Z/])/g;

  return text.replace(tokenPattern, (match, variableName?: string) => {
    if (variableName) return `{${variableName}}`;
    // keep a literal apostrophe before a syntax character: it would quote it
    if (match === "'") return "''";
    if (match === '{' || match === '}') return `'${match}'`;
    if (match === '<' && shouldEscapeTags) return QUOTED_LESS_THAN;
    return match;
  });
};

const parseICU = (text: string): ICUNode[] => {
  let index = 0;

  const parseNodes = (): ICUNode[] => {
    const nodes: ICUNode[] = [];
    let currentText = '';

    while (index < text.length) {
      const char = text[index];

      if (char === '{') {
        if (currentText) {
          nodes.push(currentText);
          currentText = '';
        }
        index++; // skip {
        nodes.push(parseArgument());
      } else if (char === '}') {
        // End of current block
        break;
      } else if (char === "'") {
        // Escaping
        if (index + 1 < text.length && text[index + 1] === "'") {
          currentText += "'";
          index += 2;
        } else if (text.startsWith(QUOTED_LESS_THAN, index)) {
          currentText += LESS_THAN_PLACEHOLDER;
          index += QUOTED_LESS_THAN.length;
        } else {
          // ICU only opens a quoted literal when the apostrophe precedes a
          // syntax character; any other apostrophe ("It's") is plain text.
          const nextQuote = QUOTABLE_SYNTAX_CHARACTERS.includes(
            text[index + 1] ?? ''
          )
            ? text.indexOf("'", index + 1)
            : -1;

          if (nextQuote !== -1) {
            // `''` inside a quoted literal is an escaped apostrophe
            currentText += text
              .substring(index + 1, nextQuote)
              .replace(/''/g, "'");
            index = nextQuote + 1;
          } else if (
            QUOTABLE_SYNTAX_CHARACTERS.includes(text[index + 1] ?? '')
          ) {
            // Unterminated quote: ICU quotes up to the end of the message
            currentText += text.substring(index + 1);
            index = text.length;
          } else {
            currentText += "'";
            index++;
          }
        }
      } else {
        currentText += char;
        index++;
      }
    }

    if (currentText) {
      nodes.push(currentText);
    }
    return nodes;
  };

  const parseArgument = (): ICUNode => {
    // We are past '{'
    // Parse name
    let name = '';
    while (index < text.length && /[^,}]/.test(text[index]!)) {
      name += text[index];
      index++;
    }
    name = name.trim();

    if (index >= text.length) throw new Error('Unclosed argument');

    if (text[index] === '}') {
      index++;
      return { type: 'argument', name };
    }

    // Must be comma
    if (text[index] === ',') {
      index++;
      // Parse type
      let type = '';
      while (index < text.length && /[^,}]/.test(text[index]!)) {
        type += text[index];
        index++;
      }
      type = type.trim();

      if (index >= text.length) throw new Error('Unclosed argument');

      if (text[index] === '}') {
        index++;
        return { type: 'argument', name, format: { type } };
      }

      if (text[index] === ',') {
        index++;

        // If plural, select or selectordinal, parse options
        if (
          type === 'plural' ||
          type === 'select' ||
          type === 'selectordinal'
        ) {
          // Parse options
          const options: Record<string, ICUNode[]> = {};

          while (index < text.length && text[index] !== '}') {
            // skip whitespace
            while (index < text.length && /\s/.test(text[index]!)) index++;

            // parse key
            let key = '';
            while (index < text.length && /[^{\s]/.test(text[index]!)) {
              key += text[index];
              index++;
            }

            while (index < text.length && /\s/.test(text[index]!)) index++;

            if (text[index] !== '{')
              throw new Error('Expected { after option key');
            index++; // skip {

            const value = parseNodes();

            if (text[index] !== '}')
              throw new Error('Expected } after option value');
            index++; // skip }

            options[key] = value;

            while (index < text.length && /\s/.test(text[index]!)) index++;
          }

          index++; // skip closing argument }

          if (type === 'plural') {
            return { type: 'plural', name, options };
          } else if (type === 'select') {
            return { type: 'select', name, options };
          } else if (type === 'selectordinal') {
            return { type: 'selectordinal', name, options };
          }
        } else {
          // Parse style for number/date/time
          let style = '';
          while (index < text.length && text[index] !== '}') {
            style += text[index];
            index++;
          }
          if (index >= text.length) throw new Error('Unclosed argument');

          style = style.trim();
          index++; // skip }

          return { type: 'argument', name, format: { type, style } };
        }
      }
    }

    throw new Error('Malformed argument');
  };

  return parseNodes();
};

/**
 * Whether a text holds a `{` / `}` that is not part of a `{{var}}` insertion,
 * i.e. a brace that was quoted in the source ICU message.
 */
const hasLiteralBrace = (text: string): boolean =>
  /[{}]/.test(text.replace(/\{\{[^{}]+\}\}/g, ''));

const HTML_TAG_PATTERN = /<[a-zA-Z0-9-]+[^>]*>/;

/** Intlayer content of a text: `html` with tags, `insert` with variables. */
const textToIntlayer = (text: string, hasVariable = false) => {
  const literalText = text
    .replaceAll(LESS_THAN_PLACEHOLDER, '<')
    .replaceAll(HASH_PLACEHOLDER, '#');

  if (HTML_TAG_PATTERN.test(text)) return html(literalText);

  // A plain string is emitted back verbatim, so literal braces need an
  // `insert()` node to be re-quoted on the way back to ICU
  return hasVariable || hasLiteralBrace(literalText)
    ? insert(literalText)
    : literalText;
};

/** Text of a plural case, where `#` stands for the number. */
const hashToVariable = (text: string, variableName: string): string =>
  text
    .replaceAll(QUOTED_HASH, HASH_PLACEHOLDER)
    .replaceAll('#', `{{${variableName}}}`);

const icuNodesToIntlayer = (nodes: ICUNode[]): any => {
  if (nodes.length === 0) return '';
  if (nodes.length === 1 && typeof nodes[0] === 'string') {
    return textToIntlayer(nodes[0]);
  }

  // Check if we can flatten to a single string (insert)
  const canFlatten = nodes.every(
    (node) => typeof node === 'string' || node?.type === 'argument'
  );
  if (canFlatten) {
    let str = '';
    for (const node of nodes) {
      if (typeof node === 'string') {
        str += node;
      } else if (typeof node !== 'string' && node?.type === 'argument') {
        if (node.format) {
          // Formatted variables keep ICU format: {var, type, style}
          str += `{${node.name}, ${node.format.type}${
            node.format.style ? `, ${node.format.style}` : ''
          }}`;
        } else {
          // Simple variables use Intlayer format: {{var}}
          str += `{{${node.name}}}`;
        }
      }
    }
    return textToIntlayer(str, true);
  }

  // One complex type covering the whole message
  if (nodes.length === 1) {
    const node = nodes[0] as Exclude<ICUNode, string> | undefined;

    if (node?.type === 'plural') {
      const options: Record<string, any> = {};
      let hasExactMatch = false;

      for (const key of Object.keys(node.options)) {
        if (key.startsWith('=')) {
          hasExactMatch = true;
          break;
        }
      }

      if (hasExactMatch) {
        const explicitKeys = Object.keys(node.options)
          .filter((key) => key.startsWith('='))
          .map((key) => key.substring(1));

        for (const [key, val] of Object.entries(node.options)) {
          // Map ICU keys to Intlayer keys (=0 -> 0, one -> 1, other -> fallback).
          // A category whose key is already taken by an explicit `=N` keeps
          // its CLDR name: ICU checks `=N` first, so both must survive.
          const categoryKey = PLURAL_CATEGORY_TO_ENUMERATION_KEY[key];
          const newKey = key.startsWith('=')
            ? key.substring(1)
            : categoryKey && !explicitKeys.includes(categoryKey)
              ? categoryKey
              : key;
          // Handle # in plural value
          // For plural, we need to pass the variable name down or replace #
          // Intlayer uses {{n}} (or whatever var name) for simple variables
          // We should replace # with {{n}} in the string parts of val
          const replacedVal = val.map((v) => {
            if (typeof v === 'string') {
              return hashToVariable(v, node.name);
            }
            return v;
          });

          options[newKey] = icuNodesToIntlayer(replacedVal);
        }

        // Preserve variable name
        options.__intlayer_icu_var = node.name;

        return enu(options);
      } else {
        for (const [key, val] of Object.entries(node.options)) {
          // Handle # in plural value
          const replacedVal = val?.map((v) => {
            if (typeof v === 'string') {
              return hashToVariable(v, node.name);
            }
            return v;
          });

          options[key] = icuNodesToIntlayer(replacedVal);
        }

        // Keep the selector name: it cannot be inferred back from the
        // branches when they don't use `#`
        return plural(
          options as any,
          node.name === DEFAULT_PLURAL_VARIABLE
            ? undefined
            : { variable: node.name }
        );
      }
    }
    if (node?.type === 'select') {
      const options: Record<string, any> = {};

      for (const [key, val] of Object.entries(node.options)) {
        // ICU names its catch-all case `other`; intlayer names it `fallback`.
        options[key === 'other' ? 'fallback' : key] = icuNodesToIntlayer(val);
      }

      // A `gender` node always selects on `gender`, so only a select on that
      // variable, with gender keys only, can become one without loss.
      const optionKeys = Object.keys(options);
      const isGender =
        node.name === 'gender' &&
        optionKeys.some((key) => key === 'male' || key === 'female') &&
        optionKeys.every((key) => ['male', 'female', 'fallback'].includes(key));

      if (isGender) {
        return gender(options as GenderContentStates<unknown>);
      }

      // Any other discriminant (status, plan, platform…) maps to a `select`
      // node, which resolves on arbitrary string values at runtime.
      return select(options, node.name);
    }

    if (node?.type === 'selectordinal') {
      // Ordinal plural ({n, selectordinal, one {#st} two {#nd} other {#th}}).
      // Stored as an enumeration with the ordinal marker: exact matches keep
      // numeric keys, CLDR ordinal categories keep their names, and the
      // runtime selects via `Intl.PluralRules(locale, { type: 'ordinal' })`.
      const options: Record<string, any> = {};

      for (const [key, val] of Object.entries(node.options)) {
        const newKey = key.startsWith('=')
          ? key.substring(1)
          : key === 'other'
            ? 'fallback'
            : key;

        const replacedVal = val.map((value) => {
          if (typeof value === 'string') {
            return hashToVariable(value, node.name);
          }
          return value;
        });

        options[newKey] = icuNodesToIntlayer(replacedVal);
      }

      options.__intlayer_icu_var = node.name;
      options.__intlayer_icu_ordinal = true;

      return enu(options);
    }
  }

  // If multiple nodes, return array
  return nodes.map((node) => icuNodesToIntlayer([node]));
};

const icuToIntlayerPlugin = {
  canHandle: (node: any) =>
    typeof node === 'string' &&
    (node.includes('{') ||
      node.includes('}') ||
      node.includes("''") ||
      node.includes(QUOTED_LESS_THAN) ||
      HTML_TAG_PATTERN.test(node)),
  transform: (node: any) => {
    try {
      const ast = parseICU(node);
      return icuNodesToIntlayer(ast);
    } catch {
      // If parsing fails, return original string
      return node;
    }
  },
};

/** Text held by a node, of which `#` is a character and not the number. */
const isTextContent = (node: any): boolean =>
  typeof node === 'string' ||
  node?.nodeType === NodeTypes.INSERTION ||
  node?.nodeType === NodeTypes.HTML ||
  node?.nodeType === NodeTypes.MARKDOWN;

const createIntlayerToIcuPlugin = ({
  shouldEscapeText = false,
  shouldEscapeTags = false,
}: IntlayerToICUOptions) => {
  /** Case of a plural, where the variable is written `#`. */
  const toPluralCase = (
    value: unknown,
    message: string,
    variableName: string
  ): string => {
    const text =
      shouldEscapeText && isTextContent(value)
        ? message.replaceAll("'#", "''#").replaceAll('#', QUOTED_HASH)
        : message;

    return text.replaceAll(`{${variableName}}`, '#');
  };

  return {
    canHandle: (node: any) => {
      if (typeof node === 'string') {
        return shouldEscapeText
          ? /[{}<]/.test(node)
          : node.includes('{') || node.includes('}');
      }

      if (
        node &&
        typeof node === 'object' &&
        (node.nodeType === NodeTypes.INSERTION ||
          node.nodeType === NodeTypes.HTML ||
          node.nodeType === NodeTypes.MARKDOWN ||
          node.nodeType === NodeTypes.ENUMERATION ||
          node.nodeType === NodeTypes.PLURAL ||
          node.nodeType === NodeTypes.GENDER ||
          node.nodeType === NodeTypes.SELECT ||
          node.nodeType === 'composite')
      ) {
        return true;
      }

      if (Array.isArray(node)) return isCompositeMessage(node);

      return false;
    },
    transform: (node: any, props: any, next: any) => {
      // Convert Intlayer's double-brace format {{var}} to ICU's single-brace format {var}
      // Plain strings may already be ICU messages: only unwrap `{{var}}`.
      // Literal braces are carried by `insert()` nodes, escaped below.
      if (typeof node === 'string') {
        return shouldEscapeText
          ? intlayerTextToIcu(node, shouldEscapeTags)
          : node.replace(/\{\{([^}]+)\}\}/g, '{$1}');
      }

      if (node.nodeType === NodeTypes.INSERTION) {
        return intlayerTextToIcu(node[NodeTypes.INSERTION], shouldEscapeTags);
      }

      if (node.nodeType === NodeTypes.HTML) {
        const htmlContent = node[NodeTypes.HTML];
        return typeof htmlContent === 'string'
          ? intlayerTextToIcu(htmlContent)
          : next(htmlContent, props);
      }

      // ICU has no Markdown type: the source is stored, to render on demand
      if (node.nodeType === NodeTypes.MARKDOWN) {
        const markdownContent = node[NodeTypes.MARKDOWN];
        return typeof markdownContent === 'string'
          ? intlayerTextToIcu(markdownContent, shouldEscapeTags)
          : next(markdownContent, props);
      }

      if (node.nodeType === NodeTypes.PLURAL) {
        const options = node[NodeTypes.PLURAL];

        const transformedOptions: Record<string, string> = {};
        for (const [key, val] of Object.entries(options)) {
          const childVal = next(val, props);
          transformedOptions[key] =
            typeof childVal === 'string' ? childVal : JSON.stringify(childVal);
        }

        // The plural selects on its declared variable, `count` by default.
        const varName: string = node.variable ?? DEFAULT_PLURAL_VARIABLE;

        const parts = [];

        for (const [key, val] of Object.entries(transformedOptions)) {
          parts.push(`${key} {${toPluralCase(options[key], val, varName)}}`);
        }
        return `{${varName}, plural, ${parts.join(' ')}}`;
      }

      if (node.nodeType === NodeTypes.ENUMERATION) {
        const options = node[NodeTypes.ENUMERATION];

        const transformedOptions: Record<string, string> = {};
        for (const [key, val] of Object.entries(options)) {
          if (key === '__intlayer_icu_var' || key === '__intlayer_icu_ordinal')
            continue;
          const childVal = next(val, props);
          transformedOptions[key] =
            typeof childVal === 'string' ? childVal : JSON.stringify(childVal);
        }

        let varName = options.__intlayer_icu_var || 'n';

        if (!options.__intlayer_icu_var) {
          const fallbackVal =
            transformedOptions.fallback ||
            transformedOptions.other ||
            Object.values(transformedOptions)[0];
          const match = fallbackVal?.match(/\{([a-zA-Z0-9_]+)\}(?!,)/);
          if (match?.[1]) {
            varName = match[1];
          }
        }

        // Ordinal enumerations round-trip back to `selectordinal`
        if (options.__intlayer_icu_ordinal === true) {
          const ordinalParts = [];

          for (const [key, val] of Object.entries(transformedOptions)) {
            let icuKey = key;
            if (key === 'fallback') icuKey = 'other';
            else if (/^\d+$/.test(key)) icuKey = `=${key}`;

            const strVal = toPluralCase(options[key], val, varName);
            ordinalParts.push(`${icuKey} {${strVal}}`);
          }

          return `{${varName}, selectordinal, ${ordinalParts.join(' ')}}`;
        }

        const keys = Object.keys(transformedOptions);
        const pluralKeys = [
          '1',
          '2',
          '<=3',
          '>=4',
          'fallback',
          'other',
          'zero',
          'one',
          'two',
          'few',
          'many',
        ];

        const isPlural = keys.every(
          (k) => pluralKeys.includes(k) || /^[<>=]?\d+(\.\d+)?$/.test(k)
        );

        const parts = [];

        if (isPlural) {
          for (const [key, val] of Object.entries(transformedOptions)) {
            let icuKey = key;
            if (key === 'fallback') icuKey = 'other';
            else if (key === '<=3') icuKey = 'few';
            else if (key === '>=4') icuKey = 'many';
            else if (/^\d+$/.test(key)) icuKey = `=${key}`;
            else if (['zero', 'one', 'two', 'few', 'many'].includes(key))
              icuKey = key;
            else icuKey = 'other';

            const strVal = toPluralCase(options[key], val, varName);
            parts.push(`${icuKey} {${strVal}}`);
          }
          return `{${varName}, plural, ${parts.join(' ')}}`;
        } else {
          const entries = Object.entries(transformedOptions).sort(
            ([keyA], [keyB]) => {
              if (keyA === 'fallback' || keyA === 'other') return 1;
              if (keyB === 'fallback' || keyB === 'other') return -1;
              return 0;
            }
          );

          for (const [key, val] of entries) {
            let icuKey = key;
            if (key === 'fallback') icuKey = 'other';
            parts.push(`${icuKey} {${val}}`);
          }
          return `{${varName}, select, ${parts.join(' ')}}`;
        }
      }

      if (node.nodeType === NodeTypes.GENDER) {
        const options = node[NodeTypes.GENDER];
        const varName = 'gender';
        const parts = [];

        const entries = Object.entries(options).sort(([keyA], [keyB]) => {
          if (keyA === 'fallback') return 1;
          if (keyB === 'fallback') return -1;
          return 0;
        });

        for (const [key, val] of entries) {
          // Branches absent from the source message are not emitted
          if (val === undefined) continue;

          let icuKey = key;
          if (key === 'fallback') icuKey = 'other';

          const childVal = next(val, props);
          const strVal =
            typeof childVal === 'string' ? childVal : JSON.stringify(childVal);

          parts.push(`${icuKey} {${strVal}}`);
        }
        return `{${varName}, select, ${parts.join(' ')}}`;
      }

      if (node.nodeType === NodeTypes.SELECT) {
        const options = node[NodeTypes.SELECT];
        const varName = node.variable || 'value';
        const parts = [];

        // ICU requires the `other` case to come last.
        const entries = Object.entries(options).sort(([keyA], [keyB]) => {
          if (keyA === 'fallback') return 1;
          if (keyB === 'fallback') return -1;
          return 0;
        });

        for (const [key, val] of entries) {
          const icuKey = key === 'fallback' ? 'other' : key;

          const childVal = next(val, props);
          const strVal =
            typeof childVal === 'string' ? childVal : JSON.stringify(childVal);

          parts.push(`${icuKey} {${strVal}}`);
        }
        return `{${varName}, select, ${parts.join(' ')}}`;
      }

      if (
        Array.isArray(node) ||
        (node.nodeType === 'composite' && Array.isArray(node.composite))
      ) {
        // handle array/composite strings that passed canHandle
        const arr = Array.isArray(node) ? node : node.composite;
        const items = arr.map((item: any) => next(item, props));
        return items.join('');
      }

      return next(node, props);
    },
  };
};

export const intlayerToICUFormatter = (
  message: Dictionary['content'],
  options: IntlayerToICUOptions = {}
): JsonValue => {
  return deepTransformNode(message, {
    dictionaryKey: 'icu',
    keyPath: [],
    plugins: [{ id: 'icu', ...createIntlayerToIcuPlugin(options) }],
  });
};

export const icuToIntlayerFormatter = (
  message: Dictionary['content']
): JsonValue => {
  return deepTransformNode(message, {
    dictionaryKey: 'icu',
    keyPath: [],
    plugins: [{ id: 'icu', ...icuToIntlayerPlugin }],
  });
};
