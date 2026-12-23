import type { ContentNode } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';

export const getDefaultNode = (
  nodeType: NodeType,
  locales: LocalesValues[],
  content?: ContentNode
): ContentNode => {
  const clonedContent = structuredClone(content);
  switch (nodeType) {
    case NodeTypes.TRANSLATION:
      return NodeTypes.formatNodeType(
        NodeTypes.TRANSLATION,
        Object.assign(
          {},
          ...locales.map((locale) => ({
            [locale]: structuredClone(clonedContent) ?? '',
          }))
        )
      ) as ContentNode;

    case NodeTypes.ENUMERATION:
      return NodeTypes.formatNodeType(NodeTypes.ENUMERATION, {
        '1': clonedContent ?? '',
      }) as ContentNode;

    case NodeTypes.PLURAL:
      return NodeTypes.formatNodeType(NodeTypes.PLURAL, {
        one: clonedContent ?? '',
        other: clonedContent ?? '',
      }) as ContentNode;

    case NodeTypes.CONDITION:
      return NodeTypes.formatNodeType(NodeTypes.CONDITION, {
        true: clonedContent ?? '',
        false: clonedContent ?? '',
      }) as ContentNode;

    case NodeTypes.GENDER:
      return NodeTypes.formatNodeType(NodeTypes.GENDER, {
        male: clonedContent ?? '',
        female: clonedContent ?? '',
        fallback: clonedContent ?? '',
      }) as ContentNode;

    case NodeTypes.SELECT:
      return NodeTypes.formatNodeType(NodeTypes.SELECT, {
        case1: clonedContent ?? '',
        fallback: clonedContent ?? '',
      }) as ContentNode;

    case NodeTypes.INSERTION:
      return NodeTypes.formatNodeType(
        NodeTypes.INSERTION,
        clonedContent ?? '',
        {
          fields: [],
        }
      ) as ContentNode;

    case NodeTypes.NESTED:
      return NodeTypes.formatNodeType(NodeTypes.NESTED, '') as ContentNode;

    case NodeTypes.MARKDOWN:
      return NodeTypes.formatNodeType(
        NodeTypes.MARKDOWN,
        clonedContent ?? ''
      ) as ContentNode;

    case NodeTypes.HTML:
      return NodeTypes.formatNodeType(NodeTypes.HTML, clonedContent ?? '', {
        tags: [],
      }) as ContentNode;

    case NodeTypes.FILE:
      return NodeTypes.formatNodeType(
        NodeTypes.FILE,
        clonedContent ?? ''
      ) as ContentNode;

    case NodeTypes.OBJECT:
      return {
        newKey: clonedContent ?? '',
      } as unknown as ContentNode;

    case NodeTypes.ARRAY:
      return [clonedContent ?? ''] as unknown as ContentNode;

    case NodeTypes.TEXT:
      return clonedContent ?? '';

    case NodeTypes.NUMBER:
      return clonedContent ?? 0;

    case NodeTypes.BOOLEAN:
      return clonedContent ?? true;

    default:
      return clonedContent ?? '';
  }
};
