import { useEditedContent } from '@editor/index';
import type { ContentNode, Dictionary } from '@intlayer/types/dictionary';
import { type FC, useState } from 'react';
import { MonacoCode } from '../IDE/MonacoCode';

type JSONEditorProps = {
  dictionary: Dictionary;
  isDarkMode?: boolean;
};

/** Parsed JSON, or `undefined` while the text is not valid. */
const parseJSON = (json: string): ContentNode | undefined => {
  try {
    return JSON.parse(json) as ContentNode;
  } catch {
    return undefined;
  }
};

/**
 * Raw JSON view of a dictionary content. The code editor keeps its own text,
 * so it is mounted again when the content changes from elsewhere (another
 * variant selected, edits discarded): typing in a stale text would write the
 * content of one dictionary into another.
 */
export const JSONEditor: FC<JSONEditorProps> = ({ dictionary, isDarkMode }) => {
  const { setEditedContent, editedContent } = useEditedContent();
  const { localId } = dictionary;

  const displayedContent =
    (localId && editedContent?.[localId]?.content) ?? dictionary.content;
  const displayedJSON = JSON.stringify(displayedContent);

  /** Content the mounted editor holds, as last read or written by it. */
  const [editorState, setEditorState] = useState({
    localId,
    json: displayedJSON,
    revision: 0,
  });

  if (editorState.localId !== localId || editorState.json !== displayedJSON) {
    setEditorState({
      localId,
      json: displayedJSON,
      revision: editorState.revision + 1,
    });
  }

  const handleChange = (json: string | undefined) => {
    const content = parseJSON(json ?? '{}');

    if (content === undefined || !localId) return;

    setEditorState((state) => ({ ...state, json: JSON.stringify(content) }));
    setEditedContent(localId, content as Dictionary['content']);
  };

  return (
    <MonacoCode
      key={editorState.revision}
      language="json"
      onChange={handleChange}
      isDarkMode={isDarkMode}
    >
      {JSON.stringify(displayedContent, null, 2)}
    </MonacoCode>
  );
};
