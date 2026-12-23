import { internationalization } from '@intlayer/config/built';
import type { ContentNode, Dictionary } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  type DeepTransformContent,
  getTranslation,
  type NodeProps,
  type Plugins,
} from '../interpreter';
import { deepTransformNode } from '../interpreter/getContent/deepTransform';
import type { TranslationContent } from '../transpiler';

/**
 * Helper function to check if a node or its children contain translation nodes
 */
const hasTranslationNodes = (node: any): boolean => {
  if (typeof node !== 'object' || node === null) {
    return false;
  }

  if (NodeTypes.isNodeOfType(node, NodeTypes.TRANSLATION)) {
    return true;
  }

  if (Array.isArray(node)) {
    return node.some(hasTranslationNodes);
  }

  return Object.values(node).some(hasTranslationNodes);
};

/** Translation plugin. Replaces node with a locale string if it is a translation node. */
export const filterTranslationsOnlyPlugin = (
  locale: LocalesValues,
  fallback?: LocalesValues
): Plugins => ({
  id: 'filter-translations-only-plugin',
  canHandle: (node: ContentNode) => {
    // Only handle objects and arrays, not primitives
    return typeof node === 'object' && node !== null;
  },
  transform: (node: ContentNode, props, deepTransformNode) => {
    if (NodeTypes.isNodeOfType(node, NodeTypes.TRANSLATION)) {
      const result = structuredClone(
        NodeTypes.getNodeContent(
          node as TranslationContent,
          NodeTypes.TRANSLATION
        )
      );

      for (const key in result) {
        const childProps = {
          ...props,
          children: result[key as unknown as keyof typeof result],
          keyPath: [
            ...props.keyPath,
            { type: NodeTypes.TRANSLATION, key } as KeyPath,
          ],
        };
        result[key as unknown as keyof typeof result] = deepTransformNode(
          result[key as unknown as keyof typeof result],
          {
            ...childProps,
            plugins: (props.plugins ?? ([] as Plugins[])).filter(
              (plugin) => plugin.id !== 'filter-translations-only-plugin'
            ),
          }
        );
      }
      return getTranslation(result, locale, fallback);
    } else if (
      typeof node === 'object' &&
      node !== null &&
      !Array.isArray(node) &&
      !NodeTypes.isContentNode(node)
    ) {
      // For regular objects, filter out properties that don't contain translations
      const result: Record<string, any> = {};
      for (const key in node as any) {
        if (hasTranslationNodes(node[key as unknown as keyof typeof node])) {
          const childProps = {
            ...props,
            children: node[key as unknown as keyof typeof node],
            keyPath: [
              ...props.keyPath,
              { type: NodeTypes.OBJECT, key } as KeyPath,
            ],
          };
          result[key] = deepTransformNode(
            node[key as unknown as keyof typeof node],
            childProps
          );
        }
      }
      return result;
    } else if (Array.isArray(node)) {
      // For arrays, keep all items but transform them
      return node.map((child, index) => {
        const childProps = {
          ...props,
          children: child,
          keyPath: [
            ...props.keyPath,
            { type: NodeTypes.ARRAY, key: index } as KeyPath,
          ],
        };
        return deepTransformNode(child, childProps);
      });
    }

    return 'to remove from the object';
  },
});

/**
 * Return the content of a node with only the translation plugin.
 *
 * @param node The node to transform.
 * @param locale The locale to use if your transformers need it (e.g. for translations).
 */
export const getFilterTranslationsOnlyContent = <
  T extends ContentNode,
  L extends LocalesValues = DeclaredLocales,
>(
  node: T,
  locale: L = internationalization?.defaultLocale as L,

  nodeProps: NodeProps,
  fallback?: LocalesValues
) => {
  const plugins: Plugins[] = [
    filterTranslationsOnlyPlugin(locale, fallback),
    ...(nodeProps.plugins ?? []),
  ];

  return deepTransformNode(node, {
    keepEscapedFields: true,
    ...nodeProps,
    plugins,
  }) as DeepTransformContent<T>;
};

export const getFilterTranslationsOnlyDictionary = (
  dictionary: Dictionary,
  locale: LocalesValues = internationalization?.defaultLocale as LocalesValues,

  fallback?: LocalesValues
) => ({
  ...dictionary,
  content: getFilterTranslationsOnlyContent(
    dictionary.content,
    locale,
    { dictionaryKey: dictionary.key, keyPath: [] },
    fallback
  ),
});
