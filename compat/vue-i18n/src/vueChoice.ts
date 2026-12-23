import {
  enumerationPlugin,
  getBasePlugins,
  type Plugins,
} from '@intlayer/core/interpreter';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';

/** Key under which a choice message keeps its forms, in message order. */
export const VUE_CHOICE_PARTS = Symbol('vue-i18n choice parts');

/** Variable marker the `vue-i18n` format adds to messages of 4+ forms. */
const VUE_I18N_VARIABLE_KEY = '__intlayer_vue_i18n_var';

/** A transformed choice message: its forms, in the order of the message. */
export type VueChoiceMessage = { [VUE_CHOICE_PARTS]: unknown[] };

/**
 * Keys of the forms of a pipe message converted by the `vue-i18n` format, in
 * message order: `{ 1, fallback }` (2 forms), `{ 0, 1, fallback }` (3 forms)
 * or `{ 0, 1, 2, …, fallback }` with the variable marker (4+ forms).
 * Undefined for any other enumeration.
 */
export const getChoiceKeys = (
  options: Record<string, unknown>
): string[] | undefined => {
  const keys = Object.keys(options);
  if (!keys.includes('fallback')) return undefined;

  const indexKeys = keys.filter(
    (key) => key !== 'fallback' && key !== VUE_I18N_VARIABLE_KEY
  );

  if (indexKeys.length === 1 && indexKeys[0] === '1') {
    return ['1', 'fallback'];
  }

  const isPositional =
    indexKeys.length >= 2 &&
    indexKeys.every((key, index) => key === String(index));
  const hasMarker = keys.includes(VUE_I18N_VARIABLE_KEY);

  // Without the marker, only the 3-form shape is a known pipe message
  if (!isPositional || (indexKeys.length > 2 && !hasMarker)) return undefined;

  return [...indexKeys, 'fallback'];
};

/** Forms of an enumeration node, keyed by their quantity. */
const getEnumerationOptions = (node: object): Record<string, unknown> =>
  (NodeTypes.getNodeContent(node, NodeTypes.ENUMERATION) ?? {}) as Record<
    string,
    unknown
  >;

/**
 * Keeps the forms of a pipe message in order, so `pluralRules` and the
 * default choice rule pick a form by position, as vue-i18n does. Called with
 * a count, the message still behaves as an enumeration.
 */
const vueChoicePlugin: Plugins = {
  id: 'vue-i18n-choice-plugin',
  canHandle: (node) =>
    NodeTypes.isNodeOfType(node, NodeTypes.ENUMERATION) &&
    getChoiceKeys(getEnumerationOptions(node)) !== undefined,
  transform: (node, props, deepTransformNode) => {
    const options = getEnumerationOptions(node);
    const parts = (getChoiceKeys(options) ?? []).map((key) =>
      deepTransformNode(options[key], {
        ...props,
        children: options[key],
        keyPath: [...props.keyPath, { type: NodeTypes.ENUMERATION, key }],
      })
    );
    const enumeration = enumerationPlugin.transform(
      node,
      props,
      deepTransformNode
    );

    return Object.assign(enumeration, { [VUE_CHOICE_PARTS]: parts });
  },
};

/** Whether a resolved value is a pipe message with its ordered forms. */
export const isVueChoiceMessage = (value: unknown): value is VueChoiceMessage =>
  (typeof value === 'function' || typeof value === 'object') &&
  value !== null &&
  Array.isArray((value as Partial<VueChoiceMessage>)[VUE_CHOICE_PARTS]);

const pluginsByLocale = new Map<string, Plugins[]>();

/**
 * Interpreter plugins of the adapter for a locale: the base plugins, with
 * pipe messages kept in order. One array per locale, so the transform cache
 * of each dictionary is reused.
 */
export const getVueI18nPlugins = (locale: LocalesValues): Plugins[] => {
  const cachedPlugins = pluginsByLocale.get(locale);
  if (cachedPlugins) return cachedPlugins;

  const plugins = [vueChoicePlugin, ...getBasePlugins(locale)];
  pluginsByLocale.set(locale, plugins);

  return plugins;
};
