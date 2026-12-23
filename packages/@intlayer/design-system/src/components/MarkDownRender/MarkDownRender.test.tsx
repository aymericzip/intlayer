import { describe, expect, it, vi } from 'bun:test';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { parseMarkdown } from 'react-intlayer/markdown';
import { MarkdownRenderer } from './MarkDownRender';

// The code block chrome needs a full provider tree: only its props matter
vi.mock('../IDE/Code', () => ({
  Code: ({
    children,
    highlightedHtml,
  }: {
    children: ReactNode;
    highlightedHtml?: string;
  }) => (
    <pre data-testid="code" data-highlighted={highlightedHtml}>
      {children}
    </pre>
  ),
}));

const INJECTED_HTML = '<img src=x onerror=alert(1)>';

describe('MarkdownRenderer', () => {
  it.each([
    `<code class="language-js" highlightedHtml="${INJECTED_HTML}">a</code>`,
    `\`\`\`js highlightedHtml="${INJECTED_HTML}"\na\n\`\`\``,
  ])('never renders the markup authored in %s', (markdown) => {
    const { getByTestId } = render(
      <MarkdownRenderer forceBlock>{markdown}</MarkdownRenderer>
    );

    expect(getByTestId('code').textContent).toContain('a');
    expect(getByTestId('code').dataset.highlighted).toBeUndefined();
  });

  it('uses the markup of a document highlighted ahead of time', () => {
    const document = parseMarkdown('```js highlightedHtml="painted"\na\n```');
    const { getByTestId } = render(
      <MarkdownRenderer>{document}</MarkdownRenderer>
    );

    expect(getByTestId('code').dataset.highlighted).toBe('painted');
  });

  it('drops scripts with tagfilter', () => {
    const { container } = render(
      <MarkdownRenderer forceBlock tagfilter>
        {'text\n\n<script>alert(1)</script>'}
      </MarkdownRenderer>
    );

    expect(container.querySelector('script')).toBeNull();
  });
});
