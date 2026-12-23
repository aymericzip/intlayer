import { isEnabled } from '@intlayer/core/editor';
import type { EditorStateManager } from '@intlayer/editor';
import type { Locale } from '@intlayer/types/allLocales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { onDestroy, onMount } from 'svelte';
import { intlayerStore } from '../client/intlayerStore';
import { setLocaleInStorage } from '../client/useLocaleStorage';

/**
 * Initialises the Intlayer editor client singleton when the editor is enabled.
 * Syncs the current locale from intlayerStore into the editor manager so the
 * editor always knows which locale the app is displaying.
 *
 * setupIntlayer keeps intlayerStore in sync whenever setLocale is called, so
 * subscribing to the store gives us reactive locale updates without needing
 * direct access to the Svelte 5 rune state.
 *
 * @param setLocale - Applies a locale requested by the editor; `setupIntlayer`
 *   passes the setter of its context, whose locale wins over the store.
 */
export const useEditor = (
  setLocale: (locale: LocalesValues) => void = intlayerStore.setLocale
) => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) return;

  let unsubscribeLocale: (() => void) | null = null;
  let unsubscribeLocaleRequest: (() => void) | null = null;

  // Set once the client started: a cancelled start must not stop the client of
  // another provider
  let stopClient: (() => void) | null = null;
  let isStopped = false;

  onMount(() => {
    import('@intlayer/editor')
      .then(({ initEditorClient, stopEditorClient }) => {
        if (isStopped) return;

        const manager: EditorStateManager = initEditorClient();
        stopClient = stopEditorClient;

        // Subscribe immediately — Svelte stores call the subscriber with the
        // current value on subscription, so the initial locale is set right away.
        unsubscribeLocale = intlayerStore.subscribe(({ locale }) => {
          if (locale) manager.currentLocale.set(locale as Locale);
        });

        unsubscribeLocaleRequest = manager.onLocaleChangeRequested(
          (requestedLocale) => {
            setLocale(requestedLocale);
            setLocaleInStorage(requestedLocale, true);
          }
        );
      })
      .catch(() => {});
  });

  onDestroy(() => {
    isStopped = true;
    unsubscribeLocale?.();
    unsubscribeLocaleRequest?.();
    stopClient?.();
  });
};
