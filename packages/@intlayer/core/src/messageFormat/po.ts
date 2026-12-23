import type { Dictionary } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import type { Plugins } from '../interpreter';
import { enu, gender, html, insert, plural } from '../transpiler';
import type {
  PluralCategory,
  PluralContentState,
} from '../transpiler/plural/plural';
import { isMessageNode } from './compositeMessage';
import {
  convertFromIntlayer,
  convertToIntlayer,
  getNodeCases,
  HTML_TAG_PATTERN,
  type JsonValue,
} from './messageNodes';

export type PortableObject = {
  msgid: string;
  msgctxt?: string;
  msgid_plural?: string;
  msgstr: string[];
};

const isPortableObject = (value: unknown): value is PortableObject =>
  typeof value === 'object' &&
  value !== null &&
  'msgid' in value &&
  'msgstr' in value;

const PLURAL_CATEGORIES: readonly PluralCategory[] = [
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
];

/**
 * Categories of the plural forms of a language, by their number. The rule of
 * the `Plural-Forms` header is not known here: these are the usual ones.
 */
const CATEGORIES_BY_FORM_COUNT: Record<number, readonly PluralCategory[]> = {
  1: ['other'],
  2: ['one', 'other'],
  // Polish, Russian: the last form is the one of `many` and `other`
  3: ['one', 'few', 'other'],
  // Slovenian
  4: ['one', 'two', 'few', 'other'],
  // Irish
  5: ['one', 'two', 'few', 'many', 'other'],
  // Arabic
  6: PLURAL_CATEGORIES,
};

/** Converts the `{{name}}` of a text to the gettext `%(name)s`. */
const textToGettext = (text: string): string =>
  text.replace(
    /\{\{([^{}]+)\}\}/g,
    (_, variableName: string) => `%(${variableName.trim()})s`
  );

/** Forms of a plural in the gettext order, `other` last. */
const getPluralForms = (cases: Map<string, string>): string[] => {
  const forms = PLURAL_CATEGORIES.flatMap((category) => {
    const form = cases.get(category);

    return form === undefined ? [] : [form];
  });

  // Gettext has no form for `other` next to the same `many`
  return cases.get('many') !== undefined &&
    cases.get('many') === cases.get('other')
    ? forms.slice(0, -1)
    : forms;
};

const portableObjectPlugin: Plugins = {
  id: 'po',
  canHandle: (node) =>
    typeof node === 'string' ||
    (isMessageNode(node) && !NodeTypes.isNodeOfType(node, NodeTypes.SELECT)),
  transform: (node: string | object, props, next): PortableObject => {
    const toText = (value: unknown): string => {
      const message: unknown = next(value, props);

      return isPortableObject(message)
        ? (message.msgstr[0] ?? '')
        : JSON.stringify(message);
    };

    if (typeof node === 'string' || Array.isArray(node)) {
      const message =
        typeof node === 'string'
          ? textToGettext(node)
          : node.map(toText).join('');

      return { msgid: message, msgstr: [message] };
    }

    const nodeType = NodeTypes.getContentNodeType(node)!;
    const content: unknown = NodeTypes.getNodeContent(node, nodeType);

    if (
      nodeType !== NodeTypes.PLURAL &&
      nodeType !== NodeTypes.ENUMERATION &&
      nodeType !== NodeTypes.GENDER
    ) {
      return next(content, props);
    }

    const cases = new Map(
      getNodeCases(content).map(([key, value]) => [key, toText(value)])
    );
    const fallback =
      cases.get(nodeType === NodeTypes.PLURAL ? 'other' : 'fallback') ??
      [...cases.values()].at(-1) ??
      '';

    if (nodeType === NodeTypes.GENDER) {
      return {
        msgctxt: 'gender',
        msgid: fallback,
        msgstr: [
          cases.get('male') ?? fallback,
          cases.get('female') ?? fallback,
          fallback,
        ],
      };
    }

    // Enumerations have no PO mapping: only their fallback is kept
    if (nodeType === NodeTypes.ENUMERATION) {
      return {
        msgctxt: 'enumeration',
        msgid: fallback,
        msgid_plural: fallback,
        msgstr: [fallback, fallback],
      };
    }

    return {
      msgid: cases.get('one') ?? fallback,
      msgid_plural: fallback,
      msgstr: getPluralForms(cases),
    };
  },
};

/** Converts a gettext message to Intlayer content. */
const gettextToIntlayer = (message: string): unknown => {
  // Python/C-style variables: %(name)s or %(name)d -> {{name}}
  const text = message.replace(/%\(([\w.-]+)\)[sdf]/g, '{{$1}}');

  if (HTML_TAG_PATTERN.test(text)) return html(text);

  return text.includes('{{') ? insert(text) : text;
};

const portableObjectToIntlayer = ({
  msgid,
  msgid_plural: msgidPlural,
  msgctxt,
  msgstr = [],
}: PortableObject): unknown => {
  // Fast-path: single string translation
  if (!msgidPlural && msgstr.length <= 1) {
    return gettextToIntlayer(msgstr[0] || msgid || '');
  }

  const lastForm = msgstr.at(-1) ?? '';

  if (msgctxt === 'gender') {
    return gender({
      male: gettextToIntlayer(msgstr[0] || msgid),
      female: gettextToIntlayer(msgstr[1] || msgstr[0] || ''),
      fallback: gettextToIntlayer(msgstr[2] || lastForm),
    });
  }

  if (msgctxt === 'enumeration') {
    return enu({
      '0': gettextToIntlayer(msgstr[0] ?? ''),
      fallback: gettextToIntlayer(lastForm),
    });
  }

  const categories = CATEGORIES_BY_FORM_COUNT[msgstr.length] ?? [
    'one',
    'other',
  ];

  return plural(
    Object.fromEntries(
      categories.map((category, index) => [
        category,
        gettextToIntlayer(
          (category === 'other' ? lastForm : msgstr[index]) ?? ''
        ),
      ])
    ) as PluralContentState<unknown>
  );
};

export const intlayerToPortableObjectFormatter = (
  dictionary: Dictionary['content']
): JsonValue => convertFromIntlayer(dictionary, [portableObjectPlugin]);

export const portableObjectToIntlayerFormatter = (
  message: JsonValue
): Dictionary['content'] =>
  convertToIntlayer(message, {
    id: 'po',
    canHandle: isPortableObject,
    transform: portableObjectToIntlayer,
  });
