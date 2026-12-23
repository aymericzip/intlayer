'use client';

import type { DictionaryContent } from '@intlayer/editor';
import { useEffect } from 'react';
import { useEditedContent } from './EditedContentContext';

const EDITED_CONTENT_STORAGE_KEY = 'INTLAYER_EDITED_CONTENT_CHANGED';

/**
 * Reads the persisted edits. Edits left by a v9 editor hold the former
 * `nodeType` content form: they are converted, as the editor and the backend
 * only read `$` nodes.
 */
export const parsePersistedEdits = async (
  persistedState: string
): Promise<DictionaryContent> => {
  const editedContent = JSON.parse(persistedState) as DictionaryContent;

  if (!persistedState.includes('"nodeType"')) return editedContent;

  const { hasV9ContentNodes, v9ToV10Content } =
    await import('@intlayer/core/messageFormat');

  return Object.fromEntries(
    Object.entries(editedContent).map(([localId, dictionary]) => [
      localId,
      hasV9ContentNodes(dictionary?.content)
        ? { ...dictionary, content: v9ToV10Content(dictionary.content) }
        : dictionary,
    ])
  ) as DictionaryContent;
};

/**
 * Persists the edited content in localStorage, and restores it on mount so
 * unsaved edits survive a page reload.
 */
export const useEditedContentPersistence = (): void => {
  const { editedContent, setEditedContentState } = useEditedContent();

  useEffect(() => {
    if (editedContent !== undefined) return;

    const persistedState = localStorage.getItem(EDITED_CONTENT_STORAGE_KEY);
    if (!persistedState) return;

    parsePersistedEdits(persistedState)
      .then(setEditedContentState)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (editedContent === undefined) return;

    try {
      localStorage.setItem(
        EDITED_CONTENT_STORAGE_KEY,
        JSON.stringify(editedContent)
      );
    } catch (error) {
      // Storage full: the edits stay in memory, only their backup is lost
      console.error(error);
    }
  }, [editedContent]);
};
