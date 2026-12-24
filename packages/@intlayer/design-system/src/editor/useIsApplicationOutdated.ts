'use client';

import { hasV9ContentNodes } from '@intlayer/core/messageFormat';
import { useMemo } from 'react';
import { useDictionariesRecord } from './DictionariesRecordContext';
import { useEditorEnabled } from './EditorEnabledContext';

/**
 * Whether the connected application runs a version of Intlayer older than v10.
 *
 * Older clients announce no version, but send their dictionaries with the
 * `nodeType` content syntax, which the editor does not read.
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Only detects these applications
 * to refuse them.
 */
export const useIsApplicationOutdated = (): boolean => {
  const { enabled } = useEditorEnabled();
  const { localeDictionaries } = useDictionariesRecord();

  const hasOutdatedContent = useMemo(
    () =>
      Object.values(localeDictionaries).some((dictionary) =>
        hasV9ContentNodes(dictionary?.content)
      ),
    [localeDictionaries]
  );

  return enabled && hasOutdatedContent;
};
