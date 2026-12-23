import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { fireEvent, render, screen } from '@testing-library/react';
import { JSONEditor } from './JSONEditor';

const editorState = vi.hoisted(() => ({
  editedContent: {} as Record<string, Partial<Dictionary>>,
  setEditedContent: vi.fn(),
}));

vi.mock('@editor/index', () => ({ useEditedContent: () => editorState }));

// Like Monaco, holds its own text: `children` is only the initial value
vi.mock('../IDE/MonacoCode', () => ({
  MonacoCode: ({
    children,
    onChange,
  }: {
    children: string;
    onChange: (value: string) => void;
  }) => (
    <textarea
      defaultValue={children}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  ),
}));

const createDictionary = (localId: string, title: string): Dictionary =>
  ({ key: 'home', localId, content: { title } }) as unknown as Dictionary;

const getText = (): string =>
  (screen.getByRole('textbox') as HTMLTextAreaElement).value;

describe('JSONEditor', () => {
  beforeEach(() => {
    editorState.editedContent = {};
    editorState.setEditedContent.mockReset();
    editorState.setEditedContent.mockImplementation((localId, content) => {
      editorState.editedContent = { [localId]: { content } };
    });
  });

  it('shows the content of the variant switched to', () => {
    const { rerender } = render(
      <JSONEditor dictionary={createDictionary('base', 'Base')} />
    );
    rerender(<JSONEditor dictionary={createDictionary('variant', 'Other')} />);

    expect(getText()).toContain('Other');
  });

  it('keeps the typed text, then follows discarded edits', () => {
    const dictionary = createDictionary('base', 'Base');
    const { rerender } = render(<JSONEditor dictionary={dictionary} />);
    const editor = screen.getByRole('textbox');

    fireEvent.change(editor, { target: { value: '{"title":"Edited"}' } });
    rerender(<JSONEditor dictionary={dictionary} />);

    expect(screen.getByRole('textbox')).toBe(editor);
    expect(getText()).toBe('{"title":"Edited"}');

    editorState.editedContent = {};
    rerender(<JSONEditor dictionary={dictionary} />);

    expect(getText()).toContain('Base');
  });
});
