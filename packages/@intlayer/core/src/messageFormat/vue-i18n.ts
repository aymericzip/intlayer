import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import type { Plugins } from '../interpreter';
import { enu, insert } from '../transpiler';
import { isMessageNode } from './compositeMessage';
import {
  convertFromIntlayer,
  convertToIntlayer,
  getNodeCases,
  type JsonValue,
  toCaseText,
} from './messageNodes';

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
const textToVueI18n = (text: string): string =>
  text.replace(
    /\{\{([^{}]+)\}\}|(@(?:\.\w+)?:)|[{}@|]/g,
    (match, variableName?: string, link?: string) =>
      variableName ? `{${variableName.trim()}}` : (link ?? `{'${match}'}`)
  );

/**
 * Syntax of a message: a literal (`{'@'}`, first group), a variable (`{name}`,
 * second group), an escaped pipe or the pipe between two choices.
 */
const SYNTAX_PATTERN = /\{\s*'((?:\\.|[^'\\])*|')'\s*\}|\{([^{}]*)\}|\\\||\|/g;

/** Splits the choices of a message, trimmed; a single one is kept as is. */
const splitChoices = (message: string): string[] => {
  const choices: string[] = [];
  let choiceStart = 0;

  for (const { 0: token, index } of message.matchAll(SYNTAX_PATTERN)) {
    if (token !== '|') continue;

    choices.push(message.slice(choiceStart, index).trim());
    choiceStart = index + 1;
  }

  if (choices.length === 0) return [message];

  return [...choices, message.slice(choiceStart).trim()];
};

const choiceToIntlayer = (choice: string): unknown => {
  let hasVariable = false;

  const text = choice.replace(
    SYNTAX_PATTERN,
    (_token, literal?: string, variableName?: string) => {
      if (literal !== undefined) return literal.replace(/\\(['\\])/g, '$1');
      if (variableName === undefined) return '|';

      hasVariable = true;
      return `{{${variableName.trim()}}}`;
    }
  );

  return hasVariable ? insert(text) : text;
};

/**
 * Converts one vue-i18n message into intlayer content.
 *
 * vue-i18n's choice rule is POSITIONAL (`1 | other`, `0 | 1 | other`), not
 * CLDR-based: an enumeration node preserves those semantics in every locale,
 * whereas a plural node would select by CLDR category (e.g. count 0 resolves
 * to 'one' in French, 'other' in English — never 'zero').
 */
const vueI18nMessageToIntlayer = (message: string): unknown => {
  const choices = splitChoices(message).map(choiceToIntlayer);

  if (choices.length === 1) return choices[0];

  const firstCount = choices.length === 2 ? 1 : 0;
  const options: Record<string, unknown> = Object.fromEntries(
    choices.map((choice, index) => [
      index === choices.length - 1 ? 'fallback' : String(index + firstCount),
      choice,
    ])
  );

  // Tells the 4+ choices from an enumeration on exact counts
  if (choices.length > 3) options.__intlayer_vue_i18n_var = 'count';

  return enu(options);
};

/** Joins choices, an empty one taking a single space: `a | | b`. */
const joinChoices = (choices: string[]): string =>
  choices.join(' | ').replaceAll(' |  |', ' | |');

/** Writes the choices of a plural: `zero | one | other`. */
const writePlural = (cases: Record<string, string>): string => {
  const other = cases.other ?? Object.values(cases).at(-1) ?? '';
  // An exact `=N` case wins over the CLDR category, as in ICU
  const zero = cases['=0'] ?? cases.zero;
  const one = cases['=1'] ?? cases.one;

  if (zero !== undefined) return joinChoices([zero, one ?? other, other]);

  return one === undefined ? other : joinChoices([one, other]);
};

/** Writes the choices of an enumeration on exact counts, by position. */
const writeEnumeration = (cases: Record<string, string>): string => {
  const fallback =
    cases.fallback ?? cases.other ?? Object.values(cases)[0] ?? '';

  if (cases['0'] === undefined) {
    return cases['1'] === undefined
      ? fallback
      : joinChoices([cases['1'], fallback]);
  }

  const lastCount = Object.keys(cases)
    .filter((key) => /^\d+$/.test(key))
    .reduce((highest, key) => Math.max(highest, Number(key)), 1);

  return joinChoices([
    ...Array.from({ length: lastCount + 1 }, (_, count) => cases[count] ?? ''),
    fallback,
  ]);
};

const createVueI18nPlugin = ({
  shouldEscapeText = false,
}: IntlayerToVueI18nOptions): Plugins => ({
  id: 'vue-i18n',
  canHandle: (node) => typeof node === 'string' || isMessageNode(node),
  transform: (node: string | object, props, next) => {
    if (typeof node === 'string') {
      // replace {{...}} with {...} even in strings
      return shouldEscapeText
        ? textToVueI18n(node)
        : node.replace(/\{\{([^{}]+)\}\}/g, '{$1}');
    }

    if (Array.isArray(node)) {
      return node.map((item) => next(item, props)).join('');
    }

    const nodeType = NodeTypes.getContentNodeType(node)!;
    const content: unknown = NodeTypes.getNodeContent(node, nodeType);

    switch (nodeType) {
      case NodeTypes.PLURAL:
      case NodeTypes.ENUMERATION: {
        const cases = Object.fromEntries(
          getNodeCases(content).map(([key, value]) => [
            key,
            toCaseText(next(value, props)),
          ])
        );

        return nodeType === NodeTypes.PLURAL
          ? writePlural(cases)
          : writeEnumeration(cases);
      }
      case NodeTypes.GENDER:
      case NodeTypes.SELECT:
        // vue-i18n has no `select` syntax: the cases become a nested message
        // object, resolved by the caller with `t('key.Draft')`
        return Object.fromEntries(
          getNodeCases(content).map(([key, value]) => [
            key === 'fallback' ? 'other' : key,
            next(value, props),
          ])
        );
      default:
        // vue-i18n has no HTML nor Markdown type: the source is stored
        return typeof content === 'string'
          ? textToVueI18n(content)
          : next(content, props);
    }
  },
});

export const intlayerToVueI18nFormatter = (
  message: Dictionary['content'],
  options: IntlayerToVueI18nOptions = {}
): JsonValue => convertFromIntlayer(message, [createVueI18nPlugin(options)]);

export const vueI18nToIntlayerFormatter = (
  message: JsonValue
): Dictionary['content'] =>
  convertToIntlayer(message, {
    id: 'vue-i18n',
    canHandle: (node) =>
      typeof node === 'string' && (node.includes('{') || node.includes('|')),
    transform: vueI18nMessageToIntlayer,
  });
