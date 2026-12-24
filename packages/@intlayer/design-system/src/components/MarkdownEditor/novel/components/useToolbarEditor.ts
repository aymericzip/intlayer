import { useCurrentEditor, useEditorState } from '@tiptap/react';

/**
 * Current editor, for the controls that show the state of the selection.
 *
 * Tiptap does not re-render its consumers on a transaction. This hook does
 * while text is selected, the only time the toolbar is visible.
 */
export const useToolbarEditor = () => {
  const { editor } = useCurrentEditor();

  useEditorState({
    editor,
    selector: ({ editor: currentEditor, transactionNumber }) =>
      !currentEditor || currentEditor.state.selection.empty
        ? null
        : transactionNumber,
  });

  return { editor };
};
