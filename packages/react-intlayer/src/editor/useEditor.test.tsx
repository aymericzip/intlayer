import { describe, expect, it, vi } from 'bun:test';
import { render, renderHook } from '@testing-library/react';

const editorManager = vi.hoisted(() => ({
  currentLocale: { set: vi.fn() },
  onLocaleChangeRequested: vi.fn((_listener: (locale: string) => void) =>
    vi.fn()
  ),
}));
const initEditorClient = vi.hoisted(() => vi.fn());
const stopEditorClient = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/config/built', () => {
  const config = {
    analytics: { enabled: false },
    auth: {},
    dictionary: {},
    editor: { enabled: true },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    studio: {},
  };
  return { ...config, default: config };
});
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));
vi.mock('@intlayer/editor', () => ({
  initEditorClient: () => {
    initEditorClient();
    return editorManager;
  },
  stopEditorClient,
}));

import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useEditor } from './useEditor';

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useEditor (React)', () => {
  it('stops the client only once it started', async () => {
    const cancelled = renderHook(() => useEditor());
    cancelled.unmount();
    await flushPromises();
    expect(initEditorClient).not.toHaveBeenCalled();
    // Would stop the client of another provider still mounted
    expect(stopEditorClient).not.toHaveBeenCalled();

    const started = renderHook(() => useEditor());
    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();

    started.unmount();
    await flushPromises();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });

  it('gives the current locale when it changed while loading', async () => {
    const Editor = () => {
      useEditor();
      return null;
    };
    const renderIn = (locale: 'en' | 'fr') => (
      <IntlayerClientContext.Provider
        value={{ locale, setLocale: () => undefined }}
      >
        <Editor />
      </IntlayerClientContext.Provider>
    );
    const { rerender, unmount } = render(renderIn('en'));
    rerender(renderIn('fr'));
    await flushPromises();

    expect(editorManager.currentLocale.set).toHaveBeenLastCalledWith('fr');
    unmount();
  });
});
