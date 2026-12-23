import { describe, expect, it, vi } from 'bun:test';
import { type ComponentChild, render } from 'preact';
import { act } from 'preact/test-utils';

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

const container = document.createElement('div');
const renderNow = (node: ComponentChild) =>
  act(() => {
    render(node, container);
  });

const Editor = () => {
  useEditor();
  return null;
};

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useEditor (Preact)', () => {
  it('stops the client only once it started', async () => {
    renderNow(<Editor />);
    renderNow(null);
    await flushPromises();
    expect(initEditorClient).not.toHaveBeenCalled();
    // Would stop the client of another provider still mounted
    expect(stopEditorClient).not.toHaveBeenCalled();

    renderNow(<Editor />);
    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();

    renderNow(null);
    await flushPromises();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });

  it('gives the current locale when it changed while loading', async () => {
    const renderIn = (locale: 'en' | 'fr') => (
      <IntlayerClientContext.Provider
        value={{ locale, setLocale: () => undefined }}
      >
        <Editor />
      </IntlayerClientContext.Provider>
    );
    renderNow(renderIn('en'));
    renderNow(renderIn('fr'));
    await flushPromises();

    expect(editorManager.currentLocale.set).toHaveBeenLastCalledWith('fr');
    renderNow(null);
  });
});
