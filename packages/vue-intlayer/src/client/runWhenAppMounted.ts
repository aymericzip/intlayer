import type { App } from 'vue';
import { INTLAYER_SYMBOL, type IntlayerProvider } from './installIntlayer';

/** Internals of a Vue app, present in every Vue 3 version. */
type AppInternals = {
  /** Root element, set by `app.mount()`. */
  _container?: unknown;
  _context: { provides: Record<symbol, unknown> };
};

/**
 * Runs `start` once the root component of the app is mounted, and the cleanup
 * it returns once the app is unmounted.
 *
 * The callers are loaded lazily, usually after `app.mount()`: a mixin added
 * then never sees the root component, so a mounted app starts at once.
 */
export const runWhenAppMounted = (
  app: App,
  start: (client: IntlayerProvider | null) => () => void
): void => {
  const { _container: container, _context: context } =
    app as unknown as AppInternals;

  const getClient = (): IntlayerProvider | null =>
    (context.provides[INTLAYER_SYMBOL] as IntlayerProvider | undefined) ?? null;

  if (container) {
    const stop = start(getClient());
    const unmount = app.unmount.bind(app);

    app.unmount = () => {
      stop();
      unmount();
    };

    return;
  }

  let stop: (() => void) | null = null;

  app.mixin({
    mounted() {
      if (this.$parent) return;
      stop = start(getClient());
    },
    unmounted() {
      if (this.$parent) return;
      stop?.();
    },
  });
};
