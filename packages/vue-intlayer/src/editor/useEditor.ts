import { isEnabled } from '@intlayer/core/editor';
import type { Locale } from '@intlayer/types/allLocales';
import {
  type App,
  inject,
  onMounted,
  onUnmounted,
  type Ref,
  watchEffect,
} from 'vue';
import {
  INTLAYER_SYMBOL,
  type IntlayerProvider,
} from '../client/installIntlayer';
import { setLocaleInStorage } from '../client/useLocaleStorage';

/**
 * Starts the editor client, syncs the client locale into it and applies the
 * locales requested by the editor.
 * Returns a cleanup function that stops the locale watcher and the client.
 */
const startEditor = (
  client: IntlayerProvider | null | undefined
): (() => void) => {
  const locale: Ref<Locale> | undefined = client?.locale;
  let stopLocaleWatch: (() => void) | null = null;
  let unsubscribeLocaleRequest: (() => void) | null = null;
  // Set once the client started: a cancelled start must not stop the client of
  // another app
  let stopClient: (() => void) | null = null;
  let stopped = false;

  import('@intlayer/editor')
    .then(({ initEditorClient, stopEditorClient }) => {
      if (stopped) return;
      const manager = initEditorClient();
      stopClient = stopEditorClient;

      if (locale) {
        stopLocaleWatch = watchEffect(() => {
          const l = locale.value;
          if (l) manager.currentLocale.set(l as Locale);
        });
      }

      unsubscribeLocaleRequest = manager.onLocaleChangeRequested(
        (requestedLocale) => {
          client?.setLocale(requestedLocale);
          setLocaleInStorage(requestedLocale, true);
        }
      );
    })
    .catch(() => {});

  return () => {
    stopped = true;
    stopLocaleWatch?.();
    unsubscribeLocaleRequest?.();
    stopClient?.();
  };
};

/**
 * Initialises the Intlayer editor client singleton when the editor is enabled.
 * Syncs the current locale from the Intlayer context into the editor manager so
 * the editor always knows which locale the app is displaying.
 *
 * @param app - When provided, hooks into the root component lifecycle via
 *   `app.mixin` (use from `installIntlayer`). When omitted, uses Vue composable
 *   lifecycle hooks (use from a component's `setup`).
 */
export const useEditor = (app?: App): void => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) return;

  if (app) {
    let stopEditor: (() => void) | null = null;

    app.mixin({
      inject: { _intlayerClient: { from: INTLAYER_SYMBOL, default: null } },
      mounted() {
        if ((this as any).$parent !== null) return;
        const client = (this as any)._intlayerClient as IntlayerProvider | null;
        stopEditor = startEditor(client);
      },
      unmounted() {
        if ((this as any).$parent !== null) return;
        stopEditor?.();
      },
    });

    return;
  }

  const intlayer = inject<IntlayerProvider>(INTLAYER_SYMBOL);
  let stopEditor: (() => void) | null = null;

  onMounted(() => {
    stopEditor = startEditor(intlayer);
  });

  onUnmounted(() => {
    stopEditor?.();
  });
};
