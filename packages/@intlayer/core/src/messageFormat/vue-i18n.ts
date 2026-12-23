import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import { deepTransformNode } from '../interpreter';
import { enu, insert } from '../transpiler';
import { isCompositeMessage } from './compositeMessage';
import type { JsonValue } from './ICU';

// Types for our AST
type VueI18nNode =
  | string
  | {
      type: 'argument';
      name: string;
    };

/** Options of `intlayerToVueI18nFormatter`. */
export type IntlayerToVueI18nOptions = {
  /**
   * Whether the plain strings are texts, whose syntax characters are escaped.
   * By default they may already be vue-i18n messages, and are kept as is.
   */
  shouldEscapeText?: boolean;
};

/**
 * Converts Intlayer text to vue-i18n text:
 * - `{{name}}` → `{name}`
 * - links (`@:key`, `@.lower:key`) are kept as is
 * - any other `{`, `}`, `@` or `|` is a literal, escaped as `{'@'}`
 */
const intlayerTextToVueI18n = (text: string): string =>
  text.replace(
    /\{\{\s*([^{}]+?)\s*\}\}|(@(?:\.\w+)?:)|[{}@|]/g,
    (match, variableName?: string, link?: string) => {
      if (variableName) return `{${variableName}}`;

      return link ?? `{'${match}'}`;
    }
  );

/** Literal interpolation (`{'@'}`) starting at an index of a message. */
const readLiteral = (
  text: string,
  index: number
): { literal: string; end: number } | undefined => {
  if (!text.startsWith("{'", index)) return undefined;

  const end = text.indexOf("'}", index + 2);

  return end === -1
    ? undefined
    : { literal: text.slice(index + 2, end), end: end + 2 };
};

const parseVueI18nPart = (text: string): VueI18nNode[] => {
  let index = 0;
  const nodes: VueI18nNode[] = [];
  let currentText = '';

  while (index < text.length) {
    const char = text[index];
    const literal = readLiteral(text, index);

    if (literal) {
      currentText += literal.literal;
      index = literal.end;
    } else if (char === '{') {
      if (currentText) {
        nodes.push(currentText);
        currentText = '';
      }
      index++; // skip {
      let name = '';
      while (index < text.length && text[index] !== '}') {
        name += text[index];
        index++;
      }
      if (index < text.length) {
        index++; // skip }
      }
      nodes.push({ type: 'argument', name: name.trim() });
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

const parseVueI18n = (text: string): VueI18nNode[][] => {
  // Split by | but handle escaped \|
  const parts: string[] = [];
  let currentPart = '';
  let index = 0;

  while (index < text.length) {
    const char = text[index];
    const literal = readLiteral(text, index);

    if (literal) {
      currentPart += text.slice(index, literal.end);
      index = literal.end;
    } else if (
      char === '\\' &&
      index + 1 < text.length &&
      text[index + 1] === '|'
    ) {
      currentPart += '|';
      index += 2;
    } else if (char === '|') {
      parts.push(currentPart.trim()); // Trim to remove surrounding spaces
      currentPart = '';
      index++;
    } else {
      currentPart += char;
      index++;
    }
  }
  parts.push(currentPart.trim()); // Trim last part too

  return parts.map(parseVueI18nPart);
};

const vueI18nPartToIntlayer = (nodes: VueI18nNode[]): any => {
  if (nodes.length === 0) return '';
  if (nodes.length === 1 && typeof nodes[0] === 'string') {
    return nodes[0];
  }

  let str = '';
  for (const node of nodes) {
    if (typeof node === 'string') {
      str += node;
    } else {
      str += `{{${node.name}}}`;
    }
  }
  return insert(str);
};

const vueI18nNodesToIntlayer = (parts: VueI18nNode[][]): any => {
  if (parts.length === 1 && parts[0]) {
    return vueI18nPartToIntlayer(parts[0]);
  }

  // Handle pluralization (choice).
  // vue-i18n's choice rule is POSITIONAL (0 | 1 | other), not CLDR-based:
  // an enumeration node preserves those semantics in every locale, whereas
  // a plural node would select by CLDR category (e.g. count 0 resolves to
  // 'one' in French, 'other' in English — never 'zero').
  const options: Record<string, any> = {};
  const varName = 'count'; // Default variable for vue-i18n choices

  if (parts.length === 2 && parts[0] && parts[1]) {
    // 2 choices: 1 | other
    return enu({
      '1': vueI18nPartToIntlayer(parts[0]),
      fallback: vueI18nPartToIntlayer(parts[1]),
    });
  }

  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    // 3 choices: 0 | 1 | other
    return enu({
      '0': vueI18nPartToIntlayer(parts[0]),
      '1': vueI18nPartToIntlayer(parts[1]),
      fallback: vueI18nPartToIntlayer(parts[2]),
    });
  }

  // > 3 choices: 0 | 1 | 2 | ... | other
  parts.forEach((part, index) => {
    if (index === parts.length - 1) {
      options.fallback = vueI18nPartToIntlayer(part);
    } else {
      options[index.toString()] = vueI18nPartToIntlayer(part);
    }
  });

  // Preserve variable name
  options.__intlayer_vue_i18n_var = varName;

  return enu(options);
};

const vueI18nToIntlayerPlugin = {
  canHandle: (node: any) =>
    typeof node === 'string' && (node.includes('{') || node.includes('|')),
  transform: (node: any) => {
    try {
      const ast = parseVueI18n(node);
      return vueI18nNodesToIntlayer(ast);
    } catch {
      return node;
    }
  },
};

const createIntlayerToVueI18nPlugin = ({
  shouldEscapeText = false,
}: IntlayerToVueI18nOptions) => ({
  canHandle: (node: any) => {
    const nodeType = NodeTypes.getContentNodeType(node);
    if (typeof node === 'string') return true;

    if (
      node &&
      typeof node === 'object' &&
      (nodeType === NodeTypes.INSERTION ||
        nodeType === NodeTypes.HTML ||
        nodeType === NodeTypes.MARKDOWN ||
        nodeType === NodeTypes.ENUMERATION ||
        nodeType === NodeTypes.PLURAL ||
        nodeType === NodeTypes.GENDER ||
        nodeType === NodeTypes.SELECT)
    ) {
      return true;
    }

    if (Array.isArray(node)) return isCompositeMessage(node);

    return false;
  },
  transform: (node: any, props: any, next: any) => {
    const nodeType = NodeTypes.getContentNodeType(node);
    if (typeof node === 'string') {
      // replace {{...}} with {...} even in strings
      return shouldEscapeText
        ? intlayerTextToVueI18n(node)
        : node.replace(/\{\{([^}]+)\}\}/g, '{$1}');
    }

    if (nodeType === NodeTypes.INSERTION) {
      return intlayerTextToVueI18n(
        node[NodeTypes.NODE_KEYS[NodeTypes.INSERTION]]
      );
    }

    // vue-i18n has no HTML nor Markdown type: the source is stored
    if (nodeType === NodeTypes.HTML || nodeType === NodeTypes.MARKDOWN) {
      const source =
        nodeType === NodeTypes.HTML
          ? NodeTypes.getNodeContent(node, NodeTypes.HTML)
          : NodeTypes.getNodeContent(node, NodeTypes.MARKDOWN);

      return typeof source === 'string'
        ? intlayerTextToVueI18n(source)
        : next(source, props);
    }

    if (nodeType === NodeTypes.PLURAL) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.PLURAL]];

      const transformedOptions: Record<string, string> = {};
      for (const [key, val] of Object.entries(options)) {
        const childVal = next(val, props);
        transformedOptions[key] =
          typeof childVal === 'string' ? childVal : JSON.stringify(childVal);
      }

      // An exact `=N` case wins over the CLDR category, as in ICU
      const zero = transformedOptions['=0'] ?? transformedOptions.zero;
      const one = transformedOptions['=1'] ?? transformedOptions.one;
      const { other } = transformedOptions;

      // vue-i18n choices are positional: `zero | one | other`
      if (zero && other) return `${zero} | ${one || other} | ${other}`;

      if (one && other) return `${one} | ${other}`;

      return other || Object.values(transformedOptions)[0];
    }

    if (nodeType === NodeTypes.ENUMERATION) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.ENUMERATION]];

      const transformedOptions: Record<string, string> = {};
      for (const [key, val] of Object.entries(options)) {
        if (
          key === '__intlayer_vue_i18n_var' ||
          key === '__intlayer_icu_var' ||
          key === '__intlayer_icu_ordinal'
        )
          continue;
        const childVal = next(val, props);
        transformedOptions[key] =
          typeof childVal === 'string' ? childVal : JSON.stringify(childVal);
      }

      const keys = Object.keys(transformedOptions);

      if (keys.includes('0')) {
        const indices = keys.filter((key) => /^\d+$/.test(key)).map(Number);
        const maxIndex = Math.max(...indices);

        const fallback =
          transformedOptions.fallback || transformedOptions.other;
        const resultParts = [];

        if (maxIndex <= 1 && !keys.includes('2')) {
          const zero = transformedOptions['0'] || '';
          const one = transformedOptions['1'] || '';
          return `${zero} | ${one} | ${fallback}`;
        }

        const limit = Math.max(1, maxIndex);

        for (let i = 0; i <= limit; i++) {
          const key = i.toString();
          if (transformedOptions[key]) {
            resultParts.push(transformedOptions[key]);
          } else {
            resultParts.push('');
          }
        }
        resultParts.push(fallback);
        return resultParts.join(' | ').replace(/ \| {2}\| /g, ' | | ');
      }

      if (
        keys.includes('1') &&
        (keys.includes('fallback') || keys.includes('other'))
      ) {
        return `${transformedOptions['1']} | ${transformedOptions.fallback || transformedOptions.other}`;
      }

      if (
        keys.length === 1 &&
        (keys.includes('fallback') || keys.includes('other'))
      ) {
        return transformedOptions.fallback || transformedOptions.other;
      }

      return (
        transformedOptions.fallback || Object.values(transformedOptions)[0]
      );
    }

    if (nodeType === NodeTypes.GENDER) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.GENDER]];
      const transformedOptions: Record<string, any> = {};

      for (const [key, val] of Object.entries(options)) {
        let newKey = key;
        if (key === 'fallback') newKey = 'other';

        const childVal = next(val, props);
        transformedOptions[newKey] = childVal;
      }
      return transformedOptions;
    }

    if (nodeType === NodeTypes.SELECT) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.SELECT]];
      const transformedOptions: Record<string, any> = {};

      // vue-i18n has no `select` syntax: the cases become a nested message
      // object, resolved by the caller with `t('key.Draft')`.
      for (const [key, val] of Object.entries(options)) {
        const newKey = key === 'fallback' ? 'other' : key;

        transformedOptions[newKey] = next(val, props);
      }
      return transformedOptions;
    }

    if (Array.isArray(node)) {
      const arr = node;
      const items = arr.map((item: any) => next(item, props));
      return items.join('');
    }

    return next(node, props);
  },
});

export const intlayerToVueI18nFormatter = (
  message: Dictionary['content'],
  options: IntlayerToVueI18nOptions = {}
): JsonValue => {
  return deepTransformNode(message, {
    dictionaryKey: 'vue-i18n',
    keyPath: [],
    plugins: [{ id: 'vue-i18n', ...createIntlayerToVueI18nPlugin(options) }],
  });
};

export const vueI18nToIntlayerFormatter = (
  message: JsonValue
): Dictionary['content'] => {
  return deepTransformNode(message, {
    dictionaryKey: 'vue-i18n',
    keyPath: [],
    plugins: [{ id: 'vue-i18n', ...vueI18nToIntlayerPlugin }],
  });
};
