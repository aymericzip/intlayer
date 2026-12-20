// jsdom ships no ResizeObserver, yet the design system's ScrollFade (in every
// Modal) observes the size of its content on mount.
if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
