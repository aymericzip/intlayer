import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MarkdownField } from './MarkdownField';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    editMode: { value: 'Edit' },
    rawMode: { value: 'Raw' },
    previewMode: { value: 'Preview' },
  }),
}));

// The real renderer needs a markdown compiler the test environment lacks
vi.mock('@components/MarkDownRender', () => ({
  MarkdownRenderer: ({ children }: { children: string }) => (
    <div data-testid="markdown-preview">{children}</div>
  ),
}));

// Uncontrolled like the real editor: only reads its initial value
vi.mock('@components/MarkdownEditor', () => ({
  MarkdownEditor: ({
    defaultValue,
    onChange,
  }: {
    defaultValue: string;
    onChange: (markdown: string) => void;
  }) => (
    <textarea
      aria-label="Rich"
      defaultValue={defaultValue}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  ),
}));

const StatefulMarkdownField = () => {
  const [value, setValue] = useState('saved');

  return (
    <>
      <MarkdownField value={value} onChange={setValue} />
      <button type="button" onClick={() => setValue('saved')}>
        Discard
      </button>
    </>
  );
};

describe('MarkdownField', () => {
  it('keeps the rich editor mounted while typing, resets it on discard', async () => {
    render(<StatefulMarkdownField />);
    const editor = await screen.findByLabelText<HTMLTextAreaElement>('Rich');

    fireEvent.change(editor, { target: { value: 'saved t' } });
    fireEvent.change(editor, { target: { value: 'saved tk' } });
    expect(screen.getByLabelText('Rich')).toBe(editor);

    fireEvent.click(screen.getByText('Discard'));
    const resetEditor = screen.getByLabelText<HTMLTextAreaElement>('Rich');
    expect(resetEditor).not.toBe(editor);
    expect(resetEditor.value).toBe('saved');
  });

  it('switches to the raw mode and writes the typed markdown', async () => {
    const onChange = vi.fn();
    render(
      <MarkdownField value="# Title" onChange={onChange} defaultMode="raw" />
    );

    const textArea = await screen.findByLabelText('Raw');
    expect((textArea as HTMLTextAreaElement).value).toBe('# Title');

    fireEvent.change(textArea, { target: { value: '# Other' } });
    expect(onChange).toHaveBeenCalledWith('# Other');
  });

  it('renders the markdown in the preview mode', async () => {
    render(<MarkdownField value="# Title" defaultMode="preview" />);

    expect((await screen.findByTestId('markdown-preview')).textContent).toBe(
      '# Title'
    );
    expect(screen.queryByLabelText('Raw')).toBeNull();
  });

  it('keeps the raw text read-only when not editable', async () => {
    render(<MarkdownField value="text" defaultMode="raw" editable={false} />);

    const textArea = await screen.findByLabelText('Raw');
    expect((textArea as HTMLTextAreaElement).readOnly).toBe(true);
  });
});
