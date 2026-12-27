import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { getAvailableKey } from './ContentEditorView/object';

/** Key given to an array item moved into an object. */
const DEFAULT_FIELD_KEY = 'item';

/** Fields of an object, or items of an array. */
type ContainerNode = Record<string, ContentNode> | ContentNode[];

export type ContentNodeMove = {
  sourceKeyPath: KeyPath[];
  /** Key path of the object or array receiving the node. */
  parentKeyPath: KeyPath[];
  /** Position in the parent, counted without the moved node. */
  index: number;
};

export type MovedContent = {
  content: ContentNode;
  /** Key path of the node once moved. */
  keyPath: KeyPath[];
};

/** Stable id of a key path, for a list or an item. */
export const getKeyPathId = (keyPath: KeyPath[]): string =>
  JSON.stringify(keyPath.map(({ type, key }) => [type, key]));

/** Reads the key path encoded by {@link getKeyPathId}. */
export const parseKeyPathId = (keyPathId: string): KeyPath[] =>
  (JSON.parse(keyPathId) as [NodeType, string | number | null][]).map(
    ([type, key]) => ({ type, ...(key !== null && { key }) }) as KeyPath
  );

/** Whether `keyPath` is `ancestorKeyPath`, or one of its descendants. */
export const getIsInsideKeyPath = (
  keyPath: KeyPath[],
  ancestorKeyPath: KeyPath[]
): boolean =>
  keyPath.length >= ancestorKeyPath.length &&
  getKeyPathId(keyPath.slice(0, ancestorKeyPath.length)) ===
    getKeyPathId(ancestorKeyPath);

/** Object or array whose children are fields or items, not a typed node. */
export const getIsContainerNode = (node: unknown): node is ContainerNode =>
  typeof node === 'object' &&
  node !== null &&
  (Array.isArray(node) || !NodeTypes.isContentNode(node));

const isTranslationSegment = ({ type }: KeyPath): boolean =>
  type === NodeTypes.TRANSLATION;

/** Any segment but a field: the first branch stands for all of them. */
export const isBranchSegment = ({ type }: KeyPath): boolean =>
  type !== NodeTypes.OBJECT;

/**
 * Whether a node can move under `parentKeyPath`: not inside itself, nor in or
 * out of a branch, e.g. from one language to another.
 *
 * @param isBoundary - Segments a node cannot cross. Translations by default.
 */
export const canMoveContentNode = (
  sourceKeyPath: KeyPath[],
  parentKeyPath: KeyPath[],
  isBoundary: (segment: KeyPath) => boolean = isTranslationSegment
): boolean => {
  const getBranchId = (keyPath: KeyPath[]): string =>
    getKeyPathId(
      keyPath.slice(0, keyPath.map(isBoundary).lastIndexOf(true) + 1)
    );

  return (
    !getIsInsideKeyPath(parentKeyPath, sourceKeyPath) &&
    getBranchId(sourceKeyPath.slice(0, -1)) === getBranchId(parentKeyPath)
  );
};

/** Node at a key path, by reference. */
const getNode = (content: unknown, keyPath: KeyPath[]): unknown =>
  keyPath.reduce<unknown>((node, { type, key }) => {
    if (typeof node !== 'object' || node === null) return undefined;

    if (type === NodeTypes.OBJECT || type === NodeTypes.ARRAY) {
      return (node as Record<string | number, unknown>)[key as string | number];
    }

    const typedContent = NodeTypes.getNodeContent(
      node,
      type as NodeTypes.ContentNodeType
    );

    return key === undefined
      ? typedContent
      : (typedContent as Record<string, unknown> | undefined)?.[key];
  }, content);

/** Replaces the fields of an object, whose order is the one of its keys. */
const setFields = (
  node: Record<string, ContentNode>,
  entries: [string, ContentNode][]
) => {
  for (const key of Object.keys(node)) delete node[key];
  for (const [key, value] of entries) node[key] = value;
};

/**
 * Moves a field or an item inside its parent, or to another object or array.
 * A field keeps its key, numbered when the new parent already has it.
 *
 * Integer-like keys are always enumerated first by JavaScript, so they cannot
 * be reordered among themselves.
 *
 * @returns A changed copy, or `undefined` when the move is not possible.
 */
export const moveContentNode = (
  content: ContentNode,
  { sourceKeyPath, parentKeyPath, index }: ContentNodeMove
): MovedContent | undefined => {
  const sourceSegment = sourceKeyPath.at(-1);
  if (
    sourceSegment?.key === undefined ||
    getIsInsideKeyPath(parentKeyPath, sourceKeyPath)
  ) {
    return undefined;
  }

  const nextContent = structuredClone(content);
  const sourceParentKeyPath = sourceKeyPath.slice(0, -1);
  const sourceParent = getNode(nextContent, sourceParentKeyPath);
  const parent = getNode(nextContent, parentKeyPath);

  if (!getIsContainerNode(sourceParent) || !getIsContainerNode(parent)) {
    return undefined;
  }

  const sourceKey = sourceSegment.key;
  if (!Object.hasOwn(sourceParent, sourceKey)) return undefined;

  const node = (sourceParent as Record<string | number, ContentNode>)[
    sourceKey
  ] as ContentNode;
  const nextParentKeyPath = [...parentKeyPath];

  if (Array.isArray(sourceParent)) {
    sourceParent.splice(Number(sourceKey), 1);

    // The items after the moved one take the previous index
    const crossedSegment = parentKeyPath[sourceParentKeyPath.length];
    if (
      crossedSegment?.type === NodeTypes.ARRAY &&
      getIsInsideKeyPath(parentKeyPath, sourceParentKeyPath) &&
      Number(crossedSegment.key) > Number(sourceKey)
    ) {
      nextParentKeyPath[sourceParentKeyPath.length] = {
        ...crossedSegment,
        key: Number(crossedSegment.key) - 1,
      };
    }
  } else {
    delete sourceParent[sourceKey];
  }

  if (Array.isArray(parent)) {
    const itemIndex = Math.min(index, parent.length);
    parent.splice(itemIndex, 0, node);

    return {
      content: nextContent,
      keyPath: [
        ...nextParentKeyPath,
        { type: NodeTypes.ARRAY, key: itemIndex },
      ],
    };
  }

  const fieldKey = getAvailableKey(
    parent,
    Array.isArray(sourceParent) ? DEFAULT_FIELD_KEY : String(sourceKey)
  );
  const entries = Object.entries(parent);
  setFields(parent, [
    ...entries.slice(0, index),
    [fieldKey, node],
    ...entries.slice(index),
  ]);

  return {
    content: nextContent,
    keyPath: [...nextParentKeyPath, { type: NodeTypes.OBJECT, key: fieldKey }],
  };
};
