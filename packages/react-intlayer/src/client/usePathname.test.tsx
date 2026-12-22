import { afterEach, describe, expect, it, vi } from 'bun:test';
import { act } from '@testing-library/react';
import type { FC } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', basePath: '' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { usePathname } from './usePathname';

const Pathname: FC = () => <p>{usePathname()}</p>;

/** What the server renders: it cannot read the browser URL */
const serverMarkup = renderToString(<Pathname />);

describe('usePathname', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('renders the server value on the server', () => {
    expect(serverMarkup).not.toContain('about');
  });

  it('hydrates the server markup, then reads the browser URL', async () => {
    window.history.replaceState(null, '', '/fr/about');

    const container = document.createElement('div');
    container.innerHTML = serverMarkup;
    const onRecoverableError = vi.fn();

    await act(async () => {
      hydrateRoot(container, <Pathname />, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.textContent).toBe('/about');
  });

  it('reads the browser URL at once on a client-only render', async () => {
    window.history.replaceState(null, '', '/fr/contact');

    const container = document.createElement('div');

    await act(async () => {
      createRoot(container).render(<Pathname />);
    });

    expect(container.textContent).toBe('/contact');
  });

  it('removes the base path before the locale', async () => {
    mockConfig.routing.basePath = '/app';
    window.history.replaceState(null, '', '/app/fr/contact');

    const container = document.createElement('div');

    try {
      await act(async () => {
        createRoot(container).render(<Pathname />);
      });

      expect(container.textContent).toBe('/contact');
    } finally {
      mockConfig.routing.basePath = '';
    }
  });
});
