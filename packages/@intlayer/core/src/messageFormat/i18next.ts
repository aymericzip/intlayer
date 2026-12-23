import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import { deepTransformNode } from '../interpreter';
import { html, insert } from '../transpiler';
import { isCompositeMessage } from './compositeMessage';
import type { JsonValue } from './ICU';

/** An HTML-like tag (`<strong>`, `<1>`), rendered through an `html` node. */
const HTML_TAG_PATTERN = /<[a-zA-Z0-9-]+[^>]*>/;

/** A closed `{{…}}` interpolation. */
const INTERPOLATION_PATTERN = /\{\{[\s\S]*?\}\}/;

/**
 * Converts one i18next message into intlayer content.
 *
 * As in i18next, only `{{…}}` is syntax: single braces stay text
 * (`Press {Ctrl+K}`, `$t(key, {"count": 1})`, ICU blocks), and each
 * interpolation keeps its spelling so write-back leaves the source unchanged.
 * Plurals and contexts are key suffixes (`key_one`, `key_male`), kept as keys.
 */
const i18nextMessageToIntlayer = (message: string) => {
  if (HTML_TAG_PATTERN.test(message)) return html(message);
  if (INTERPOLATION_PATTERN.test(message)) return insert(message);

  return message;
};

const i18nextToIntlayerPlugin = {
  canHandle: (node: unknown): node is string =>
    typeof node === 'string' &&
    (node.includes('{{') || HTML_TAG_PATTERN.test(node)),
  transform: (node: string) => i18nextMessageToIntlayer(node),
};

/** Content keyed by name: a plain object, not an intlayer node. */
type ContentRecord = Record<string, unknown>;

const isContentRecord = (value: unknown): value is ContentRecord =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  !NodeTypes.isContentNode(value);

/** Plural variable i18next reads `key_<category>` suffixes on. */
const I18NEXT_PLURAL_VARIABLE = 'count';

/** Prefix of an exact count branch of a plural node: `=0`, `=1`. */
const EXACT_COUNT_PREFIX = '=';

/** The exact count i18next has a suffix for: `key_zero`. */
const EXACT_ZERO = '=0';

/**
 * i18next entries for a plural, gender or select node stored under `key`:
 * `key_one`/`key_other` for a plural on `count`; `key_male`… with `key` as the
 * fallback for a context; `key_male_one` for a plural inside a context.
 * `undefined` when the node has no suffix form (it is written as ICU).
 */
const getSuffixedEntries = (
  key: string,
  value: unknown,
  isContextAllowed = true
): [string, unknown][] | undefined => {
  if (typeof value !== 'object' || value === null) return undefined;

  const nodeType = NodeTypes.getContentNodeType(value);

  if (nodeType === NodeTypes.PLURAL) {
    const variable = NodeTypes.getNodeAttribute<string>(value, 'variable');

    if (variable && variable !== I18NEXT_PLURAL_VARIABLE) {
      return undefined;
    }

    const branches = Object.entries(
      NodeTypes.getNodeContent(value, NodeTypes.PLURAL) as ContentRecord
    ).filter(([, content]) => content !== undefined);

    // An exact count has no suffix, but `=0`: i18next reads `key_zero` for a
    // count of 0 in every language, before the CLDR category
    if (
      branches.some(
        ([category]) =>
          category.startsWith(EXACT_COUNT_PREFIX) && category !== EXACT_ZERO
      )
    ) {
      return undefined;
    }

    const hasExactZero = branches.some(([category]) => category === EXACT_ZERO);

    return branches
      .filter(([category]) => !(hasExactZero && category === 'zero'))
      .map(([category, content]) => [
        `${key}_${category === EXACT_ZERO ? 'zero' : category}`,
        content,
      ]);
  }

  if (
    isContextAllowed &&
    (nodeType === NodeTypes.GENDER || nodeType === NodeTypes.SELECT)
  ) {
    return Object.entries(
      NodeTypes.getNodeContent(value, nodeType) as ContentRecord
    )
      .filter(([, content]) => content !== undefined)
      .flatMap(([context, content]): [string, unknown][] => {
        const contextKey = context === 'fallback' ? key : `${key}_${context}`;

        return (
          getSuffixedEntries(contextKey, content, false) ?? [
            [contextKey, content],
          ]
        );
      });
  }

  return undefined;
};

/**
 * Rewrites plural, gender and select nodes held by object keys as i18next
 * suffixed keys, which plain i18next resolves (it prints ICU blocks as text).
 * A node keeps its key, and is written as ICU, when a suffixed key would
 * overwrite an existing sibling.
 */
const expandSuffixedKeys = (content: unknown): unknown => {
  if (Array.isArray(content)) return content.map(expandSuffixedKeys);
  if (!isContentRecord(content)) return content;

  const expandedEntries = Object.entries(content).flatMap(
    ([key, value]): [string, unknown][] => {
      const suffixedEntries = getSuffixedEntries(key, value);
      const isCollisionFree = suffixedEntries?.every(
        ([suffixedKey]) => suffixedKey === key || !(suffixedKey in content)
      );

      return suffixedEntries && isCollisionFree
        ? suffixedEntries
        : [[key, value]];
    }
  );

  return Object.fromEntries(
    expandedEntries.map(([key, value]) => [key, expandSuffixedKeys(value)])
  );
};

/**
 * Plural, gender and select nodes that have no suffixed keys, which i18next
 * would display as raw ICU text: in an array, around other texts, on another
 * variable than `count`, nested twice, or colliding with a sibling.
 */
export const getUnexpandedNodes = (content: unknown): Set<unknown> => {
  const unexpandedNodes = new Set<unknown>();

  const collect = (value: unknown): void => {
    if (typeof value !== 'object' || value === null) return;

    const nodeType = NodeTypes.getContentNodeType(value);

    if (
      nodeType === NodeTypes.PLURAL ||
      nodeType === NodeTypes.GENDER ||
      nodeType === NodeTypes.SELECT
    ) {
      unexpandedNodes.add(value);
    }

    if (!nodeType) Object.values(value).forEach(collect);
  };

  collect(expandSuffixedKeys(content));

  return unexpandedNodes;
};

const intlayerToI18nextPlugin = {
  canHandle: (node: any) => {
    const nodeType = NodeTypes.getContentNodeType(node);
    if (typeof node === 'string') return true;

    if (
      node &&
      typeof node === 'object' &&
      (nodeType === NodeTypes.INSERTION ||
        nodeType === NodeTypes.HTML ||
        nodeType === NodeTypes.MARKDOWN ||
        (nodeType === NodeTypes.NESTED &&
          NodeTypes.getNodeAttribute(node, 'path')) ||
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
      return node;
    }

    if (nodeType === NodeTypes.INSERTION) {
      return node[NodeTypes.NODE_KEYS[NodeTypes.INSERTION]];
    }

    if (nodeType === NodeTypes.HTML) {
      return node[NodeTypes.NODE_KEYS[NodeTypes.HTML]];
    }

    // i18next has no Markdown type: the source is stored, to render on demand
    if (nodeType === NodeTypes.MARKDOWN) {
      return next(node[NodeTypes.NODE_KEYS[NodeTypes.MARKDOWN]], props);
    }

    if (nodeType === NodeTypes.NESTED) {
      const dictionaryKey = NodeTypes.getNodeContent(node, NodeTypes.NESTED);
      const path = NodeTypes.getNodeAttribute(node, 'path');
      return `$t(${dictionaryKey}:${path})`;
    }

    if (nodeType === NodeTypes.PLURAL) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.PLURAL]];

      const transformedOptions: Record<string, string> = {};
      for (const [key, val] of Object.entries(options)) {
        const childVal = next(val, props);
        transformedOptions[key] =
          typeof childVal === 'string' ? childVal : JSON.stringify(childVal);
      }

      // A plural selects on its `variable`, `count` by default
      const varName: string =
        node[NodeTypes.NODE_ATTRIBUTE_KEYS.variable] ?? I18NEXT_PLURAL_VARIABLE;

      const parts = [];

      for (const [key, val] of Object.entries(transformedOptions)) {
        const icuKey = key;
        let strVal = val;

        strVal = strVal.replace(/\{\{\s*([^}]+?)\s*\}\}/g, '{$1}');
        strVal = strVal.replace(new RegExp(`\\{${varName}\\}`, 'g'), '#');

        parts.push(`${icuKey} {${strVal}}`);
      }
      return `{${varName}, plural, ${parts.join(' ')}}`;
    }

    if (nodeType === NodeTypes.ENUMERATION) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.ENUMERATION]];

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
          fallbackVal?.match(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/) ||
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

          strVal = strVal.replace(/\{\{\s*([^}]+?)\s*\}\}/g, '{$1}');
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
          strVal = strVal.replace(/\{\{\s*([^}]+?)\s*\}\}/g, '{$1}');

          parts.push(`${icuKey} {${strVal}}`);
        }
        return `{${varName}, select, ${parts.join(' ')}}`;
      }
    }

    if (nodeType === NodeTypes.GENDER) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.GENDER]];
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

        strVal = strVal.replace(/\{\{\s*([^}]+?)\s*\}\}/g, '{$1}');
        parts.push(`${icuKey} {${strVal}}`);
      }
      return `{${varName}, select, ${parts.join(' ')}}`;
    }

    if (nodeType === NodeTypes.SELECT) {
      const options = node[NodeTypes.NODE_KEYS[NodeTypes.SELECT]];
      const varName = node[NodeTypes.NODE_ATTRIBUTE_KEYS.variable] || 'value';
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

        strVal = strVal.replace(/\{\{\s*([^}]+?)\s*\}\}/g, '{$1}');
        parts.push(`${icuKey} {${strVal}}`);
      }
      return `{${varName}, select, ${parts.join(' ')}}`;
    }

    if (Array.isArray(node)) {
      const arr = node;
      const items = arr.map((item: any) => next(item, props));
      return items.join('');
    }

    return next(node, props);
  },
};

export const intlayerToI18nextFormatter = (
  message: Dictionary['content']
): JsonValue => {
  return deepTransformNode(expandSuffixedKeys(message), {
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
