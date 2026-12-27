'use client';

import { useEditedContent, useFocusUnmergedDictionary } from '@editor/index';
import { useSortable } from '@hooks/useSortable';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import {
  type ContentNodeMove,
  canMoveContentNode,
  getIsInsideKeyPath,
  getKeyPathId,
  moveContentNode,
  parseKeyPathId,
} from './moveContentNode';

/**
 * Moves the fields and items of the edited content of `dictionary`, inside
 * their parent or to another one (grid rows, tree nodes, structure keys).
 *
 * @returns A function returning the key path of the node once moved.
 */
export const useContentNodeMove = (dictionary: Dictionary) => {
  const { editedContent, addEditedContent } = useEditedContent();
  const { focusedContent, setFocusedContentKeyPath } =
    useFocusUnmergedDictionary();
  const localId = dictionary.localId as LocalDictionaryId;

  return (move: ContentNodeMove): KeyPath[] | undefined => {
    const movedContent = moveContentNode(
      editedContent?.[localId]?.content ?? dictionary.content,
      move
    );
    if (!movedContent) return undefined;

    const { content, keyPath } = movedContent;
    const focusedKeyPath = focusedContent?.keyPath;
    addEditedContent(localId, content);

    // The selection follows the moved node
    if (
      focusedKeyPath &&
      getIsInsideKeyPath(focusedKeyPath, move.sourceKeyPath)
    ) {
      setFocusedContentKeyPath([
        ...keyPath,
        ...focusedKeyPath.slice(move.sourceKeyPath.length),
      ]);
    }

    return keyPath;
  };
};

/**
 * Drag and drop of a content tree whose lists and items are identified by
 * `getKeyPathId`.
 *
 * @param isBoundary - Segments a node cannot cross. Translations by default.
 */
export const useContentTreeSortable = (
  dictionary: Dictionary,
  isBoundary?: (segment: KeyPath) => boolean
) => {
  const moveNode = useContentNodeMove(dictionary);

  return useSortable({
    isTree: true,
    canMove: ({ itemId, toListId }) =>
      canMoveContentNode(
        parseKeyPathId(itemId),
        parseKeyPathId(toListId),
        isBoundary
      ),
    onMove: ({ itemId, toListId, index }) => {
      const keyPath = moveNode({
        sourceKeyPath: parseKeyPathId(itemId),
        parentKeyPath: parseKeyPathId(toListId),
        index,
      });

      return keyPath && getKeyPathId(keyPath);
    },
  });
};
