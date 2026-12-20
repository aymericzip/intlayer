// jsdom ships no ResizeObserver, yet layout-aware components (TabSelector,
// useItemSelector…) instantiate one on mount.
if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

// jsdom's Blob has no stream(), yet shiki's inlined oniguruma WASM is
// decompressed through `new Blob([binary]).stream()` on import.
if (typeof Blob.prototype.stream !== 'function') {
  Blob.prototype.stream = function stream(this: Blob) {
    return new ReadableStream<Uint8Array>({
      start: async (controller) => {
        controller.enqueue(new Uint8Array(await this.arrayBuffer()));
        controller.close();
      },
    }) as ReturnType<Blob['stream']>;
  };
}

// Bundlers replace this module with the configuration of the app. Its Node
// fallback loads the configuration file through esbuild, which jsdom breaks.
vi.mock('@intlayer/config/built', () => {
  const configuration = {
    internationalization: { locales: ['en'], defaultLocale: 'en' },
    routing: { mode: 'prefix-no-default', storage: {} },
    editor: { enabled: false },
    studio: {},
    auth: {},
    liveContent: { enabled: false },
    analytics: { enabled: false },
    dictionary: {},
    log: { mode: 'disabled' },
  };

  return { ...configuration, default: configuration };
});
