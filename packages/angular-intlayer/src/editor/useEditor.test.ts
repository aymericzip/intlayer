import { describe, expect, it, vi } from 'bun:test';
import { Injector, runInInjectionContext } from '@angular/core';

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
// The locale sync needs the scheduler of an application
vi.mock('@angular/core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@angular/core')>()),
  effect: () => ({ destroy: () => undefined }),
}));
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));
vi.mock('@intlayer/editor', () => ({
  initEditorClient: () => {
    initEditorClient();
    return editorManager;
  },
  stopEditorClient,
}));

import { useEditor } from './useEditor';

/** Runs `useEditor` in an injector, which is its own DestroyRef. */
const createEditorInjector = () => {
  const injector = Injector.create({ providers: [] }) as Injector & {
    destroy: () => void;
  };
  runInInjectionContext(injector, () => useEditor());

  return injector;
};

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useEditor (Angular)', () => {
  it('stops the client only once it started', async () => {
    const cancelled = createEditorInjector();
    cancelled.destroy();
    await flushPromises();
    expect(initEditorClient).not.toHaveBeenCalled();
    // Would stop the client of another provider still mounted
    expect(stopEditorClient).not.toHaveBeenCalled();

    const started = createEditorInjector();
    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();

    started.destroy();
    await flushPromises();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });
});
