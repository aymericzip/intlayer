import { describe, expect, it, vi } from 'bun:test';
import { render } from '@solidjs/web';

// Inside the editor frame
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));

import { ContentSelector } from './ContentSelector';

const keyPath = [{ type: 'object', key: 'title' }] as const;

describe('ContentSelector inside the editor frame', () => {
  it('adds the wrapper once mounted, around the same children', async () => {
    const container = document.createElement('div');

    const dispose = render(
      () => (
        <p>
          <ContentSelector dictionaryKey="home" keyPath={[...keyPath]}>
            Hello
          </ContentSelector>
        </p>
      ),
      container
    );

    // Mount effects may be scheduled after the first render
    await new Promise((resolve) => setTimeout(resolve, 0));

    const wrapper = container.querySelector(
      'intlayer-content-selector-wrapper'
    );

    expect(wrapper?.getAttribute('dictionary-key')).toBe('home');
    expect(wrapper?.getAttribute('key-path')).toBe(JSON.stringify(keyPath));
    expect(container.textContent).toBe('Hello');

    dispose();
  });
});
