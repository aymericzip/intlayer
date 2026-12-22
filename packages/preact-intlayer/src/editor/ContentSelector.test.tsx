import { describe, expect, it, vi } from 'bun:test';
import { hydrate } from 'preact';
import { act } from 'preact/test-utils';

// Inside the editor frame
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));
vi.mock('@intlayer/editor', () => ({ defineIntlayerElements: () => {} }));

import { ContentSelector } from './ContentSelector';

const keyPath = [{ type: 'object', key: 'title' }] as const;

describe('ContentSelector inside the editor frame', () => {
  it('hydrates the server markup, then adds the wrapper', async () => {
    const container = document.createElement('div');
    // What the server (never in the editor frame) rendered
    container.innerHTML = '<p>Hello</p>';
    const serverParagraph = container.firstChild;
    const renderedMarkups: string[] = [];

    const App = () => (
      <p>
        <ContentSelector dictionaryKey="home" keyPath={[...keyPath]}>
          Hello
        </ContentSelector>
      </p>
    );

    await act(() => {
      hydrate(<App />, container);
      // Hydration (before the effects) reuses the server markup as is
      renderedMarkups.push(container.innerHTML);
    });

    expect(renderedMarkups[0]).toBe('<p>Hello</p>');
    expect(container.firstChild).toBe(serverParagraph);

    const wrapper = container.querySelector(
      'intlayer-content-selector-wrapper'
    );

    expect(wrapper?.getAttribute('dictionary-key')).toBe('home');
    expect(wrapper?.getAttribute('key-path')).toBe(JSON.stringify(keyPath));
    expect(wrapper?.textContent).toBe('Hello');
  });
});
