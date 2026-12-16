import { fireEvent, render, screen } from '@testing-library/react';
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

describe('MarkdownField', () => {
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
