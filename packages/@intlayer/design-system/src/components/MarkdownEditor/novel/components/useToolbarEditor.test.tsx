import { describe, expect, it } from 'bun:test';
import { act, render, waitFor } from '@testing-library/react';
import type { Editor } from '@tiptap/core';
import type { FC } from 'react';
import { defaultExtensions } from '../../extensions';
import { EditorContent, EditorRoot } from './editor';
import { useToolbarEditor } from './useToolbarEditor';

describe('useToolbarEditor', () => {
  it('follows the block of the selection', async () => {
    const createdEditors: Editor[] = [];

    const ActiveBlock: FC = () => {
      const { editor } = useToolbarEditor();
      return (
        <output>{editor?.isActive('orderedList') ? 'list' : 'other'}</output>
      );
    };

    const { container } = render(
      <EditorRoot>
        <EditorContent
          immediatelyRender={false}
          initialContent={'# Title\n\n1. first\n2. second'}
          extensions={defaultExtensions}
          onCreate={({ editor }) => createdEditors.push(editor)}
        >
          <ActiveBlock />
        </EditorContent>
      </EditorRoot>
    );

    await waitFor(() => expect(createdEditors).toHaveLength(1));
    expect(container.querySelector('output')?.textContent).toBe('other');

    const [editor] = createdEditors;
    let itemPosition = 0;
    editor.state.doc.descendants((node, position) => {
      if (node.text === 'second') itemPosition = position;
    });
    act(() => {
      editor.commands.setTextSelection({
        from: itemPosition,
        to: itemPosition + 3,
      });
    });

    await waitFor(() =>
      expect(container.querySelector('output')?.textContent).toBe('list')
    );
  });
});
