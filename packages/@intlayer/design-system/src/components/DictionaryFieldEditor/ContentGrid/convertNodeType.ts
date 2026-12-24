import {
  getDefaultNode,
  getEmptyNode,
  getNodeType,
} from '@intlayer/core/dictionaryManipulator';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { getTypedContent } from './flattenContentRows';

export type ConvertNodeTypeOptions = {
  locales: string[];
  sourceLocale: string;
};

export type ConvertNodeTypeResult = {
  node: ContentNode;
  /** False when part of the previous value could not be carried over. */
  isLossless: boolean;
};

const WRAPPER_TYPES: NodeType[] = [
  NodeTypes.MARKDOWN,
  NodeTypes.HTML,
  NodeTypes.INSERTION,
];

const KEYED_TYPES: NodeType[] = [
  NodeTypes.ENUMERATION,
  NodeTypes.PLURAL,
  NodeTypes.CONDITION,
  NodeTypes.GENDER,
  NodeTypes.SELECT,
];

const PRIMITIVE_TYPES: NodeType[] = [
  NodeTypes.TEXT,
  NodeTypes.NUMBER,
  NodeTypes.BOOLEAN,
];

/** Values a wrapper (`md()`, `html()`, `insert()`) cannot hold. */
const UNWRAPPABLE_TYPES: NodeType[] = [NodeTypes.OBJECT, NodeTypes.ARRAY];

const castPrimitive = (
  value: ContentNode,
  targetType: NodeType
): ConvertNodeTypeResult | undefined => {
  if (getNodeType(value) === targetType) {
    return { node: value, isLossless: true };
  }
  if (targetType === NodeTypes.TEXT && typeof value !== 'object') {
    return { node: String(value ?? ''), isLossless: true };
  }
  if (targetType === NodeTypes.NUMBER && typeof value === 'string') {
    const parsed = Number(value);
    if (value.trim() !== '' && !Number.isNaN(parsed)) {
      return { node: parsed, isLossless: true };
    }
  }

  return undefined;
};

/** True when a translation sits above the key path: it cannot hold another. */
export const getIsInTranslation = (keyPath: KeyPath[]): boolean =>
  keyPath.some(({ type }) => type === NodeTypes.TRANSLATION);

const getHasTranslation = (node: ContentNode): boolean => {
  if (!node || typeof node !== 'object') return false;
  if (getNodeType(node) === NodeTypes.TRANSLATION) return true;

  return Object.values(node).some((child) =>
    getHasTranslation(child as ContentNode)
  );
};

/**
 * Node as read in one locale, its inner translations resolved. A missing
 * value stays empty instead of repeating the source locale.
 */
const getNodeInLocale = (
  node: ContentNode,
  locale: string,
  sourceLocale: string
): ContentNode => {
  if (!node || typeof node !== 'object') return node;

  if (getNodeType(node) === NodeTypes.TRANSLATION) {
    const translations = (getTypedContent(node) ?? {}) as Record<
      string,
      ContentNode
    >;
    const value =
      translations[locale] ??
      getEmptyNode(
        translations[sourceLocale] ?? Object.values(translations)[0] ?? ''
      );

    return getNodeInLocale(value, locale, sourceLocale);
  }

  if (Array.isArray(node)) {
    return (node as ContentNode[]).map((item) =>
      getNodeInLocale(item, locale, sourceLocale)
    ) as unknown as ContentNode;
  }

  return Object.fromEntries(
    Object.entries(node).map(([key, child]) => [
      key,
      getNodeInLocale(child as ContentNode, locale, sourceLocale),
    ])
  ) as ContentNode;
};

/**
 * Changes the type of a node while keeping as much of its value as possible.
 * Most real type changes are wraps (`text` → `t(text)`, `t()` → `md(t())`)
 * or unwraps, which never need to lose data.
 */
export const convertNodeType = (
  node: ContentNode,
  targetType: NodeType,
  { locales, sourceLocale }: ConvertNodeTypeOptions
): ConvertNodeTypeResult => {
  const currentType = getNodeType(node);

  if (currentType === targetType) return { node, isLossless: true };

  // Unwrap: keep the inner value, then convert it
  if (
    WRAPPER_TYPES.includes(currentType) &&
    !WRAPPER_TYPES.includes(targetType)
  ) {
    return convertNodeType(getTypedContent(node), targetType, {
      locales,
      sourceLocale,
    });
  }

  // Wrap: the current node becomes the content of the new one
  if (targetType === NodeTypes.TRANSLATION) {
    // Translations cannot be nested: the inner ones move up to the new node
    const hasTranslation = getHasTranslation(node);

    const getLocaleNode = (locale: string): ContentNode => {
      if (hasTranslation) return getNodeInLocale(node, locale, sourceLocale);
      return locale === sourceLocale
        ? structuredClone(node)
        : getEmptyNode(node);
    };

    return {
      node: NodeTypes.formatNodeType(
        NodeTypes.TRANSLATION,
        Object.fromEntries(
          locales.map((locale) => [locale, getLocaleNode(locale)])
        )
      ) as ContentNode,
      isLossless: true,
    };
  }

  if (WRAPPER_TYPES.includes(targetType)) {
    // One wrapper replaces another: only the inner value moves
    const wrappedNode = WRAPPER_TYPES.includes(currentType)
      ? getTypedContent(node)
      : node;
    const wrappedType = getNodeType(wrappedNode);

    // A wrapper holds a string or a node: structures cannot be carried over
    if (UNWRAPPABLE_TYPES.includes(wrappedType)) {
      return { node: getDefaultNode(targetType, locales), isLossless: false };
    }

    // Default node of the wrapper, holding the current value with the
    // computed attributes it starts with (`$fields`, `$tags`)
    return {
      node: getDefaultNode(
        targetType,
        locales,
        PRIMITIVE_TYPES.includes(wrappedType)
          ? String(wrappedNode)
          : wrappedNode
      ),
      isLossless: true,
    };
  }

  if (currentType === NodeTypes.TRANSLATION) {
    const translations = (getTypedContent(node) ?? {}) as Record<
      string,
      ContentNode
    >;
    const sourceValue =
      translations[sourceLocale] ?? Object.values(translations)[0];
    const result = convertNodeType(sourceValue ?? '', targetType, {
      locales,
      sourceLocale,
    });

    return {
      node: result.node,
      isLossless: result.isLossless && Object.keys(translations).length <= 1,
    };
  }

  if (PRIMITIVE_TYPES.includes(currentType)) {
    if (PRIMITIVE_TYPES.includes(targetType)) {
      return (
        castPrimitive(node, targetType) ?? {
          node: getDefaultNode(targetType, locales),
          isLossless: false,
        }
      );
    }

    if (KEYED_TYPES.includes(targetType) || targetType === NodeTypes.ARRAY) {
      return {
        node: getDefaultNode(targetType, locales, node),
        isLossless: true,
      };
    }
  }

  // Keyed → primitive: keep the first branch
  if (
    KEYED_TYPES.includes(currentType) &&
    PRIMITIVE_TYPES.includes(targetType)
  ) {
    const branches = Object.values(
      (getTypedContent(node) ?? {}) as Record<string, ContentNode>
    );
    const result = castPrimitive(branches[0] ?? '', targetType);

    if (result) {
      return { node: result.node, isLossless: branches.length <= 1 };
    }
  }

  return { node: getDefaultNode(targetType, locales), isLossless: false };
};

/**
 * Applies a conversion to every branch of a node (each locale, each plural
 * form, each array item…), so changing the type of its children keeps the
 * value of each one.
 */
export const convertNodeBranches = (
  node: ContentNode,
  convertBranch: (branch: ContentNode) => ContentNode,
  locales: string[]
): ContentNode => {
  if (Array.isArray(node)) {
    const items = node as ContentNode[];

    return (items.length > 0
      ? items.map(convertBranch)
      : [convertBranch(undefined)]) as unknown as ContentNode;
  }

  const nodeType = NodeTypes.getContentNodeType(node);

  if (nodeType === undefined) return convertBranch(node);

  const branches = Object.entries(
    (getTypedContent(node) ?? {}) as Record<string, ContentNode>
  );

  if (branches.length === 0) {
    return getDefaultNode(nodeType, locales, convertBranch(undefined));
  }

  return NodeTypes.setNodeContent(
    node as object,
    nodeType,
    Object.fromEntries(
      branches.map(([key, branch]) => [key, convertBranch(branch)])
    )
  ) as ContentNode;
};
