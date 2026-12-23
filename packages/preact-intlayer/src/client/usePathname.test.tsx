import { afterEach, describe, expect, it, vi } from 'bun:test';
import { hydrate, render } from 'preact';
import { act } from 'preact/test-utils';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', basePath: '' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { getPathWithoutLocale } from '@intlayer/core/localization';
import { usePathname } from './usePathname';

const Pathname = () => <p>{usePathname()}</p>;

describe('usePathname', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('hydrates the server markup, then reads the browser URL', async () => {
    window.history.replaceState(null, '', '/fr/about');

    const container = document.createElement('div');
    // The server cannot read the browser URL
    const serverMarkup = `<p>${getPathWithoutLocale('')}</p>`;
    container.innerHTML = serverMarkup;
    const renderedMarkups: string[] = [];

    await act(() => {
      hydrate(<Pathname />, container);
      renderedMarkups.push(container.innerHTML);
    });

    expect(renderedMarkups[0]).toBe(serverMarkup);
    expect(container.textContent).toBe('/about');
  });

  it('removes the base path before the locale', async () => {
    mockConfig.routing.basePath = '/app';
    window.history.replaceState(null, '', '/app/fr/contact');

    const container = document.createElement('div');

    try {
      await act(() => {
        render(<Pathname />, container);
      });

      expect(container.textContent).toBe('/contact');
    } finally {
      mockConfig.routing.basePath = '';
    }
  });
});
