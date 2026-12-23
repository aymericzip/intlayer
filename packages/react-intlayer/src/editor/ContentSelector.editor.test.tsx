import { describe, expect, it, vi } from 'bun:test';
import { act } from '@testing-library/react';
import type { FC } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

// Inside the editor frame
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));

import { ContentSelector } from './ContentSelector';

const App: FC = () => (
  <p>
    <ContentSelector
      dictionaryKey="home"
      keyPath={[{ type: 'object', key: 'title' }]}
    >
      Hello
    </ContentSelector>
  </p>
);

const wrapperSelector = 'intlayer-content-selector-wrapper';

describe('ContentSelector inside the editor frame', () => {
  it('renders no wrapper on the server', () => {
    expect(renderToString(<App />)).toBe('<p>Hello</p>');
  });

  it('hydrates the server markup, then adds the wrapper', async () => {
    const container = document.createElement('div');
    // What the server (never in the editor frame) rendered
    container.innerHTML = '<p>Hello</p>';
    document.body.appendChild(container);

    const onRecoverableError = vi.fn();

    await act(async () => {
      hydrateRoot(container, <App />, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();

    const wrapper = container.querySelector(wrapperSelector);

    expect(wrapper?.getAttribute('dictionary-key')).toBe('home');
    expect(wrapper?.getAttribute('key-path')).toBe(
      JSON.stringify([{ type: 'object', key: 'title' }])
    );
    expect(wrapper?.textContent).toBe('Hello');

    container.remove();
  });

  it('wraps at once on a client-only render', async () => {
    const container = document.createElement('div');

    await act(async () => {
      createRoot(container).render(<App />);
    });

    expect(container.querySelector(wrapperSelector)?.textContent).toBe('Hello');
  });
});
