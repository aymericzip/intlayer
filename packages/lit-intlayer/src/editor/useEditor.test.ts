import { describe, expect, it, vi } from 'bun:test';
import type { ReactiveController, ReactiveControllerHost } from 'lit';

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

/** Host recording the controller of `useEditor`. */
const createEditorController = (): ReactiveController => {
  const controllers: ReactiveController[] = [];

  useEditor({
    addController: (controller) => controllers.push(controller),
    removeController: () => undefined,
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(true),
  } satisfies ReactiveControllerHost);

  return controllers[0]!;
};

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useEditor (Lit)', () => {
  it('stops the client only once it started', async () => {
    const controller = createEditorController();
    controller.hostConnected?.();
    controller.hostDisconnected?.();
    await flushPromises();
    expect(initEditorClient).not.toHaveBeenCalled();
    // Would stop the client of another provider still mounted
    expect(stopEditorClient).not.toHaveBeenCalled();

    // Moved in the page: connected again before the module resolved
    controller.hostConnected?.();
    controller.hostDisconnected?.();
    controller.hostConnected?.();
    await flushPromises();
    expect(initEditorClient).toHaveBeenCalledOnce();

    controller.hostDisconnected?.();
    await flushPromises();
    expect(stopEditorClient).toHaveBeenCalledOnce();
  });
});
