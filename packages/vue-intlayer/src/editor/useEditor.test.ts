import { describe, expect, it, vi } from 'bun:test';
import { createApp, defineComponent } from 'vue';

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

import {
  createIntlayerClient,
  INTLAYER_SYMBOL,
} from '../client/installIntlayer';
import { useEditor } from './useEditor';

const mountEditor = () => {
  const application = createApp(
    defineComponent({
      setup: () => {
        useEditor();

        return () => null;
      },
    })
  );
  application.provide(INTLAYER_SYMBOL, createIntlayerClient());
  application.mount(document.createElement('div'));

  return application;
};

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useEditor (Vue)', () => {
  it('stops the client only once it started', async () => {
    const cancelled = mountEditor();
    cancelled.unmount();
    await flushPromises();
    expect(initEditorClient).not.toHaveBeenCalled();
    // Would stop the client of another provider still mounted
    expect(stopEditorClient).not.toHaveBeenCalled();

    const started = mountEditor();
    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();

    started.unmount();
    await flushPromises();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });

  it.each([
    ['already mounted', true],
    ['mounted afterwards', false],
  ])('starts the client of an app %s', async (_label, isMountedFirst) => {
    initEditorClient.mockClear();
    stopEditorClient.mockClear();

    const client = createIntlayerClient();
    const application = createApp(defineComponent(() => () => null));
    const mount = () => application.mount(document.createElement('div'));
    application.provide(INTLAYER_SYMBOL, client);

    // `installIntlayer` loads the editor lazily, usually after `app.mount()`
    if (isMountedFirst) mount();
    useEditor(application);
    if (!isMountedFirst) mount();

    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();
    expect(editorManager.currentLocale.set).toHaveBeenCalledWith(
      client.locale.value
    );

    application.unmount();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });
});
