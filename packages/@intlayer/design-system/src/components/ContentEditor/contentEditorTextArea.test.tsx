import { describe, expect, it, vi } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  type ContentEditorStartActionsProps,
  ContentEditorTextArea,
} from './ContentEditorTextArea';

vi.mock('@api/useUser', () => ({
  useUser: () => ({ isAuthenticated: false }),
}));

const InsertName = ({ text, onInsert }: ContentEditorStartActionsProps) => (
  <button type="button" onClick={() => onInsert('{{name}}')}>
    insert into {text}
  </button>
);

const renderEditor = (isCommittedOnBlur = true) => {
  const onContentChange = vi.fn();
  render(
    <ContentEditorTextArea
      onContentChange={onContentChange}
      isCommittedOnBlur={isCommittedOnBlur}
      StartActions={InsertName}
    >
      {'Hi '}
    </ContentEditorTextArea>
  );
  const insertButton = screen.getByText(/insert into/);

  return {
    onContentChange,
    insertButton,
    textBox: screen.getByRole('textbox'),
  };
};

describe('ContentEditorTextArea', () => {
  it('saves the draft when the focus leaves the editor', () => {
    const { onContentChange, insertButton, textBox } = renderEditor();
    fireEvent.click(insertButton);
    expect(insertButton.textContent).toBe('insert into Hi {{name}}');
    expect(onContentChange).not.toHaveBeenCalled();

    fireEvent.blur(textBox, { relatedTarget: insertButton });
    expect(onContentChange).not.toHaveBeenCalled();

    fireEvent.blur(textBox, { relatedTarget: document.body });
    expect(onContentChange).toHaveBeenCalledTimes(1);
    expect(onContentChange).toHaveBeenCalledWith('Hi {{name}}');
  });

  it('drops a cancelled draft', () => {
    const { onContentChange, insertButton, textBox } = renderEditor();
    fireEvent.click(insertButton);
    fireEvent.keyDown(textBox, { key: 'Escape' });
    fireEvent.blur(screen.getByRole('textbox'), {
      relatedTarget: document.body,
    });

    expect(onContentChange).not.toHaveBeenCalled();
  });

  it('waits for the save button by default', () => {
    const { onContentChange, insertButton, textBox } = renderEditor(false);
    fireEvent.click(insertButton);
    fireEvent.blur(textBox, { relatedTarget: document.body });

    expect(onContentChange).not.toHaveBeenCalled();
  });

  it('starts from the new value when it changes from outside', () => {
    const onContentChange = vi.fn();
    const renderValue = (value: string) => (
      <ContentEditorTextArea
        onContentChange={onContentChange}
        isCommittedOnBlur
        StartActions={InsertName}
      >
        {value}
      </ContentEditorTextArea>
    );
    const { rerender } = render(renderValue('Hi '));
    fireEvent.click(screen.getByText(/insert into/));
    rerender(renderValue('Hello '));

    expect(screen.getByText(/insert into/).textContent).toBe(
      'insert into Hello '
    );
    fireEvent.blur(screen.getByRole('textbox'), {
      relatedTarget: document.body,
    });
    expect(onContentChange).not.toHaveBeenCalled();
  });
});
