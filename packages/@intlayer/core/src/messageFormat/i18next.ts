import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import { deepTransformNode } from '../interpreter';
import { enu, gender, html, insert, plural, select } from '../transpiler';
import type { JsonValue } from './ICU';

// Types for our AST
type I18NextNode =
  | string
  | {
      type: 'argument';
      name: string;
      format?: { type: string; style?: string };
    }
  | { type: 'plural'; name: string; options: Record<string, I18NextNode[]> }
  | { type: 'select'; name: string; options: Record<string, I18NextNode[]> };

/** `{name, plural|select|number|date|time …`: an ICU argument with a format. */
const FORMATTED_ARGUMENT_PATTERN =
  /^\{\s*[\p{L}\p{N}_$][\p{L}\p{N}_$.-]*\s*,\s*(?:plural|select|number|date|time)\s*[,}]/u;

/** `{name}`: a bare ICU argument. */
const SIMPLE_ARGUMENT_PATTERN = /^\{\s*[\p{L}\p{N}_$][\p{L}\p{N}_$.-]*\s*\}/u;

/**
 * Parses an i18next message into nodes.
 *
 * i18next treats single braces as literal text, so a lone `{…}` or `}` at the
 * top level stays text (`Press {Ctrl+K}`, `$t(key, {"count": 1})`). Only ICU
 * blocks with a known format (`{count, plural, …}`) are parsed there; bare
 * `{name}` arguments are read inside plural/select options, where the reverse
 * formatter writes them.
 */
const parseI18Next = (text: string): I18NextNode[] => {
  let index = 0;

  const isICUArgumentStart = (isInsideOption: boolean): boolean => {
    const remainingText = text.slice(index);

    return (
      FORMATTED_ARGUMENT_PATTERN.test(remainingText) ||
      (isInsideOption && SIMPLE_ARGUMENT_PATTERN.test(remainingText))
    );
  };

  const parseNodes = (isInsideOption: boolean): I18NextNode[] => {
    const nodes: I18NextNode[] = [];
    let currentText = '';

    while (index < text.length) {
      const char = text[index];

      // Standard i18next variable: {{var}}
      if (char === '{' && text[index + 1] === '{') {
        if (currentText) {
          nodes.push(currentText);
          currentText = '';
        }
        index += 2; // skip {{
        nodes.push(parseStandardArgument());
      }
      // ICU syntax: {var, plural, ...}, or {var} inside an option
      else if (char === '{' && isICUArgumentStart(isInsideOption)) {
        if (currentText) {
          nodes.push(currentText);
          currentText = '';
        }
        index++; // skip {
        nodes.push(parseICUArgument());
      } else if (char === '}' && isInsideOption) {
        // End of the current plural/select option
        break;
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

  const parseStandardArgument = (): I18NextNode => {
    // We are past '{{'
    let name = '';
    while (index < text.length) {
      // Check for closing }}
      if (text[index] === '}' && text[index + 1] === '}') {
        index += 2; // skip }}
        // Unescaped `{{- name}}` → `{{-name}}`: the compat runtime exposes
        // every value, unescaped, under `-name`.
        return { type: 'argument', name: name.trim().replace(/^-\s+/, '-') };
      }
      name += text[index];
      index++;
    }
    throw new Error('Unclosed i18next variable');
  };

  const parseICUArgument = (): I18NextNode => {
    // We are past '{'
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

        // If plural or select, parse options
        if (type === 'plural' || type === 'select') {
          const options: Record<string, I18NextNode[]> = {};

          while (index < text.length && text[index] !== '}') {
            while (index < text.length && /\s/.test(text[index]!)) index++;

            let key = '';
            while (index < text.length && /[^{\s]/.test(text[index]!)) {
              key += text[index];
              index++;
            }

            while (index < text.length && /\s/.test(text[index]!)) index++;

            if (text[index] !== '{')
              throw new Error('Expected { after option key');
            index++; // skip {

            const value = parseNodes(true);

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

  return parseNodes(false);
};

const i18nextNodesToIntlayer = (nodes: I18NextNode[]): any => {
  if (nodes.length === 0) return '';
  if (nodes.length === 1 && typeof nodes[0] === 'string') {
    const node = nodes[0];
    if (/<[a-zA-Z0-9-]+[^>]*>/.test(node)) {
      return html(node);
    }
    return node;
  }

  const canFlatten = nodes.every(
    (node) => typeof node === 'string' || node.type === 'argument'
  );

  if (canFlatten) {
    let str = '';
    for (const node of nodes) {
      if (typeof node === 'string') {
        str += node;
      } else if (typeof node !== 'string' && node.type === 'argument') {
        if (node.format) {
          // For formatted arguments, use ICU syntax: {name, type, style}
          str += `{${node.name}, ${node.format.type}${
            node.format.style ? `, ${node.format.style}` : ''
          }}`;
        } else {
          // For simple arguments, use standard i18next: {{name}}
          str += `{{${node.name}}}`;
        }
      }
    }
    if (/<[a-zA-Z0-9-]+[^>]*>/.test(str)) {
      return html(str);
    }
    return insert(str);
  }

  if (nodes.length === 1) {
    const node = nodes[0];
    if (typeof node === 'string') {
      if (/<[a-zA-Z0-9-]+[^>]*>/.test(node)) {
        return html(node);
      }
      return node;
    }

    if (node?.type === 'argument') {
      if (node.format) {
        return insert(
          `{${node.name}, ${node.format.type}${
            node.format.style ? `, ${node.format.style}` : ''
          }}`
        );
      }
      return insert(`{{${node.name}}}`);
    }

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
        for (const [key, val] of Object.entries(node.options)) {
          let newKey = key;
          if (key.startsWith('=')) {
            newKey = key.substring(1);
          } else if (key === 'one') {
            newKey = '1';
          } else if (key === 'two') {
            newKey = '2';
          } else if (key === 'few') {
            newKey = '<=3';
          } else if (key === 'many') {
            newKey = '>=4';
          } else if (key === 'other') {
            newKey = 'fallback';
          }
          // Handle # replacement
          const replacedVal = val.map((v) => {
            if (typeof v === 'string') {
              // In ICU plural, # is replaced by the number
              // In i18next, if using ICU plugin, it behaves same.
              // We map it to {{varName}} in Intlayer
              return v.replace(/#/g, `{{${node.name}}}`);
            }
            return v;
          });

          options[newKey] = i18nextNodesToIntlayer(replacedVal);
        }

        // Preserve variable name
        options.__intlayer_icu_var = node.name;

        return enu(options);
      } else {
        for (const [key, val] of Object.entries(node.options)) {
          // Handle # replacement
          const replacedVal = val.map((v) => {
            if (typeof v === 'string') {
              return v.replace(/#/g, `{{${node.name}}}`);
            }
            return v;
          });

          options[key] = i18nextNodesToIntlayer(replacedVal);
        }

        return plural(options as any);
      }
    }

    if (node?.type === 'select') {
      const options: Record<string, any> = {};
      for (const [key, val] of Object.entries(node.options)) {
        // ICU names its catch-all case `other`; intlayer names it `fallback`.
        options[key === 'other' ? 'fallback' : key] =
          i18nextNodesToIntlayer(val);
      }

      // Check for gender
      const optionKeys = Object.keys(options);
      const isGender =
        (options.male || options.female) &&
        optionKeys.every((k) =>
          ['male', 'female', 'other', 'fallback'].includes(k)
        );

      if (isGender) {
        return gender({
          fallback: options.fallback,
          male: options.male,
          female: options.female,
        });
      }

      // Any other discriminant maps to a `select` node, which resolves on
      // arbitrary string values at runtime.
      return select(options, node.name);
    }
  }

  return nodes.map((node) => i18nextNodesToIntlayer([node]));
};

const i18nextToIntlayerPlugin = {
  canHandle: (node: any) =>
    typeof node === 'string' &&
    (node.includes('{') ||
      node.includes('}') ||
      /<[a-zA-Z0-9-]+[^>]*>/.test(node)),
  transform: (node: any) => {
    try {
      const ast = parseI18Next(node);
      return i18nextNodesToIntlayer(ast);
    } catch {
      return node;
    }
  },
};

const intlayerToI18nextPlugin = {
  canHandle: (node: any) => {
    if (typeof node === 'string') return true;

    if (
      node &&
      typeof node === 'object' &&
      (node.nodeType === NodeTypes.INSERTION ||
        node.nodeType === NodeTypes.HTML ||
        node.nodeType === NodeTypes.ENUMERATION ||
        node.nodeType === NodeTypes.PLURAL ||
        node.nodeType === NodeTypes.GENDER ||
        node.nodeType === NodeTypes.SELECT ||
        node.nodeType === 'composite')
    ) {
      return true;
    }

    if (Array.isArray(node)) {
      if (node.length === 0) return false;

      let hasNode = false;
      let hasPlainObjectOrArray = false;

      for (const item of node) {
        if (typeof item === 'string') {
        } else if (
          item &&
          typeof item === 'object' &&
          (item.nodeType === NodeTypes.INSERTION ||
            item.nodeType === NodeTypes.HTML ||
            item.nodeType === NodeTypes.ENUMERATION ||
            item.nodeType === NodeTypes.PLURAL ||
            item.nodeType === NodeTypes.GENDER ||
            item.nodeType === NodeTypes.SELECT ||
            item.nodeType === 'composite')
        ) {
          hasNode = true;
        } else {
          hasPlainObjectOrArray = true;
        }
      }

      // If it contains plain objects or nested arrays, it's a structural array
      if (hasPlainObjectOrArray) return false;
      // If it contains ONLY strings, it's a structural array, not a composite string
      if (!hasNode) return false;

      return true;
    }

    return false;
  },
  transform: (node: any, props: any, next: any) => {
    if (typeof node === 'string') {
      return node;
    }

    if (node.nodeType === NodeTypes.INSERTION) {
      if (node[NodeTypes.INSERTION].match(/\{[^}]*,[^}]*\}/)) {
        return node[NodeTypes.INSERTION];
      }
      return node[NodeTypes.INSERTION];
    }

    if (node.nodeType === NodeTypes.HTML) {
      return node[NodeTypes.HTML];
    }

    if (node.nodeType === NodeTypes.PLURAL) {
      const options = node[NodeTypes.PLURAL];

      const transformedOptions: Record<string, string> = {};
      for (const [key, val] of Object.entries(options)) {
        const childVal = next(val, props);
        transformedOptions[key] =
          typeof childVal === 'string' ? childVal : JSON.stringify(childVal);
      }

      let varName = 'count';

      const fallbackVal =
        transformedOptions.other || Object.values(transformedOptions)[0];

      if (fallbackVal) {
        const match =
          fallbackVal.match(/\{\{([a-zA-Z0-9_]+)\}\}/) ||
          fallbackVal.match(/\{([a-zA-Z0-9_]+)\}(?!,)/);
        if (match?.[1]) {
          varName = match[1];
        }
      }

      const parts = [];

      for (const [key, val] of Object.entries(transformedOptions)) {
        const icuKey = key;
        let strVal = val;

        strVal = strVal.replace(/\{\{([^}]+)\}\}/g, '{$1}');
        strVal = strVal.replace(new RegExp(`\\{${varName}\\}`, 'g'), '#');

        parts.push(`${icuKey} {${strVal}}`);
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

      let varName = options.__intlayer_icu_var || 'count';

      if (!options.__intlayer_icu_var) {
        const fallbackVal =
          transformedOptions.fallback ||
          transformedOptions.other ||
          Object.values(transformedOptions)[0];

        const match =
          fallbackVal?.match(/\{\{([a-zA-Z0-9_]+)\}\}/) ||
          fallbackVal?.match(/\{([a-zA-Z0-9_]+)\}(?!,)/);
        if (match?.[1]) {
          varName = match[1];
        }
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

          let strVal = val;

          strVal = strVal.replace(/\{\{([^}]+)\}\}/g, '{$1}');
          strVal = strVal.replace(new RegExp(`\\{${varName}\\}`, 'g'), '#');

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

          let strVal = val;
          strVal = strVal.replace(/\{\{([^}]+)\}\}/g, '{$1}');

          parts.push(`${icuKey} {${strVal}}`);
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
        let icuKey = key;
        if (key === 'fallback') icuKey = 'other';

        const childVal = next(val, props);
        let strVal =
          typeof childVal === 'string' ? childVal : JSON.stringify(childVal);

        strVal = strVal.replace(/\{\{([^}]+)\}\}/g, '{$1}');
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
        let strVal =
          typeof childVal === 'string' ? childVal : JSON.stringify(childVal);

        strVal = strVal.replace(/\{\{([^}]+)\}\}/g, '{$1}');
        parts.push(`${icuKey} {${strVal}}`);
      }
      return `{${varName}, select, ${parts.join(' ')}}`;
    }

    if (
      Array.isArray(node) ||
      (node.nodeType === 'composite' && Array.isArray(node.composite))
    ) {
      const arr = Array.isArray(node) ? node : node.composite;
      const items = arr.map((item: any) => next(item, props));
      return items.join('');
    }

    return next(node, props);
  },
};

export const intlayerToI18nextFormatter = (
  message: Dictionary['content']
): JsonValue => {
  return deepTransformNode(message, {
    dictionaryKey: 'i18next',
    keyPath: [],
    plugins: [{ id: 'i18next', ...intlayerToI18nextPlugin }],
  });
};

export const i18nextToIntlayerFormatter = (
  message: JsonValue
): Dictionary['content'] => {
  return deepTransformNode(message, {
    dictionaryKey: 'i18next',
    keyPath: [],
    plugins: [{ id: 'i18next', ...i18nextToIntlayerPlugin }],
  });
};
