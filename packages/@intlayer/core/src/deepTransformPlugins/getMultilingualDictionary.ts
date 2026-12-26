import type { Dictionary, TypedNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  deepTransformNode,
  type NodeProps,
  type Plugins,
} from '../interpreter';
import { t } from '../transpiler';

/**
 * Transform a per-locale dictionary into a multilingual dictionary.
 *
 * Example:
 * ```json
 * {
 *   "key": "about-page",
 *   "locale": "en",
 *   "content": {
 *     "myContent": "English content"
 *   }
 * }
 * ```
 *
 * ```json
 * {
 *   "key": "about-page",
 *   "content": {
 *     "myContent": t({
 *       "en": "English content",
 *     })
 *   }
 * }
 * ```
 */
export const getMultilingualDictionary = (
  dictionary: Dictionary
): Dictionary => {
  if (!dictionary.locale) {
    return dictionary;
  }

  const locale = dictionary.locale;

  const wrapPrimitiveInTranslationPlugin: Plugins = {
    id: 'wrap-primitive-in-translation',
    canHandle: (node) =>
      typeof node === 'string' ||
      typeof node === 'number' ||
      typeof node === 'boolean',
    transform: (node) => t({ [locale]: node } as Record<string, unknown>),
  };

  const traverseTypedNodePlugin: Plugins = {
    id: 'traverse-typed-node-plugin',
    canHandle: (node) => NodeTypes.isContentNode(node),
    transform: (node: TypedNode, props, transformFn) => {
      const nodeType = NodeTypes.getContentNodeType(node)!;

      // A dictionary key or a file path is not a translatable text, and a
      // translation (added in the CMS) already tells its locales
      if (
        nodeType === NodeTypes.NESTED ||
        nodeType === NodeTypes.FILE ||
        nodeType === NodeTypes.TRANSLATION
      ) {
        return node;
      }

      const inner = structuredClone(
        NodeTypes.getNodeContent(node, nodeType) as any
      );

      // A wrapped node is transformed as such, or its attributes would be too
      if (
        typeof inner !== 'object' ||
        inner === null ||
        NodeTypes.isContentNode(inner)
      ) {
        const transformed = transformFn(inner, {
          ...props,
          children: inner,
          keyPath: [
            ...props.keyPath,
            { type: nodeType, key: nodeType } as KeyPath,
          ],
        });
        return NodeTypes.setNodeContent(node, nodeType, transformed);
      }

      for (const key in inner) {
        const childProps: NodeProps = {
          ...props,
          children: inner[key as unknown as keyof typeof inner],
          keyPath: [...props.keyPath, { type: nodeType, key } as KeyPath],
        };
        inner[key as unknown as keyof typeof inner] = transformFn(
          inner[key as unknown as keyof typeof inner],
          childProps
        );
      }

      return NodeTypes.setNodeContent(node, nodeType, inner);
    },
  };

  const transformedContent = deepTransformNode(
    JSON.parse(JSON.stringify(dictionary.content)),
    {
      dictionaryKey: dictionary.key,
      keyPath: [],
      keepEscapedFields: true,
      plugins: [traverseTypedNodePlugin, wrapPrimitiveInTranslationPlugin],
    }
  );

  const { locale: _omitLocale, ...rest } = dictionary as any;
  return {
    ...rest,
    content: transformedContent,
    ...(dictionary.metadata !== undefined && {
      metadata: t({ [locale]: dictionary.metadata } as Record<string, unknown>),
    }),
  } as Dictionary;
};
