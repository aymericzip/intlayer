import { afterEach, describe, expect, it, vi } from 'bun:test';
import { render } from '@solidjs/web';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  default: mockConfig,
  editor: mockConfig.editor,
  internationalization: mockConfig.internationalization,
}));

import { MarkdownProvider } from './MarkdownProvider';
import { MarkdownRenderer } from './MarkdownRenderer';

describe('MarkdownRenderer', () => {
  let dispose: VoidFunction | undefined;

  afterEach(() => {
    dispose?.();
    dispose = undefined;
    document.body.innerHTML = '';
  });

  it('renders the output of a synchronous renderMarkdown right away', () => {
    const container = document.createElement('div');
    document.body.append(container);

    dispose = render(
      () => (
        <MarkdownProvider
          renderMarkdown={(content) => <p id="output">{String(content)}</p>}
        >
          <MarkdownRenderer dictionaryKey="key" keyPath={[]}>
            # Title
          </MarkdownRenderer>
        </MarkdownProvider>
      ),
      container
    );

    expect(container.querySelector('#output')?.textContent).toBe('# Title');
  });
});
