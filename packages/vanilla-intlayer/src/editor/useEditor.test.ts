import { describe, expect, it, vi } from 'bun:test';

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

import { useEditor } from './useEditor';

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useEditor (vanilla)', () => {
  it('stops the client only once it started', async () => {
    const cancel = useEditor();
    cancel();
    await flushPromises();
    expect(initEditorClient).not.toHaveBeenCalled();
    // Would stop the client of another provider still mounted
    expect(stopEditorClient).not.toHaveBeenCalled();

    const stop = useEditor();
    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();

    stop();
    stop();
    await flushPromises();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });
});
