'use client';

import { usePushDictionaries, useWriteDictionary } from '@api/index';
import {
  useDictionariesRecordActions,
  useEditedContentActions,
  useEditorStateManager,
} from '@editor/index';
import type { Dictionary } from '@intlayer/types/dictionary';
import { markClearedFields } from './dictionaryEdits';

/** Where a dictionary is saved: the CMS, or its local `.content` file. */
export type DictionarySaveTarget = 'remote' | 'local';

/**
 * Saves an edited dictionary, then promotes it to the saved state and drops
 * its pending edits. Edits made while the save was running are kept, still to
 * save. Errors are reported by the mutation toasts.
 *
 * @example
 * ```tsx
 * const { saveDictionary, isPushing } = useDictionarySave();
 * const isSaved = await saveDictionary(dictionary, 'remote');
 * ```
 */
export const useDictionarySave = () => {
  const { setLocaleDictionary } = useDictionariesRecordActions();
  const { restoreEditedContent } = useEditedContentActions();
  const editorStateManager = useEditorStateManager();
  const { mutateAsync: pushDictionaries, isPending: isPushing } =
    usePushDictionaries();
  const { mutateAsync: writeDictionary, isPending: isWriting } =
    useWriteDictionary();

  /** Pending edits of a dictionary, read from the store rather than a render. */
  const getSerializedEdits = ({ localId }: Dictionary): string | undefined =>
    localId &&
    JSON.stringify(editorStateManager?.editedContent.value?.[localId]);

  /** Resolves whether the dictionary was saved. */
  const saveDictionary = async (
    dictionary: Dictionary,
    target: DictionarySaveTarget
  ): Promise<boolean> => {
    const editsToSave = getSerializedEdits(dictionary);

    try {
      if (target === 'remote') {
        const result = await pushDictionaries({
          dictionaries: [markClearedFields(dictionary)],
        });

        if (!result) return false;
      } else {
        await writeDictionary({ dictionary });
      }
    } catch {
      return false;
    }

    setLocaleDictionary(dictionary);

    if (dictionary.localId && getSerializedEdits(dictionary) === editsToSave) {
      restoreEditedContent(dictionary.localId);
    }

    return true;
  };

  return {
    saveDictionary,
    isPushing,
    isWriting,
    isSaving: isPushing || isWriting,
  };
};
