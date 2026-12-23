import { isEnabled } from '@intlayer/core/editor';
import type { EditorStateManager } from '@intlayer/editor';
import type { Locale } from '@intlayer/types/allLocales';
import { getIntlayerClient } from '../client/installIntlayer';
import { setLocaleInStorage } from '../client/useLocaleStorage';

/**
 * Initialises the Intlayer visual editor client.
 *
 * Does nothing when `INTLAYER_EDITOR_ENABLED` is `"false"` or the editor
 * package reports that it is disabled.
 *
 * Call this once at application startup.
 *
 * @returns A cleanup function that stops the editor.
 *
 * @example
 * ```ts
 * import { installIntlayer, useEditor } from 'vanilla-intlayer';
 *
 * installIntlayer('en');
 * const stopEditor = useEditor();
 * ```
 */

export const useEditor = (): (() => void) => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled)
    return () => {};

  let unsubscribeLocale: (() => void) | null = null;
  let unsubscribeLocaleRequest: (() => void) | null = null;
  // Set once the client started: a cancelled start must not stop the client of
  // another caller
  let stopClient: (() => void) | null = null;
  let stopped = false;

  import('@intlayer/editor')
    .then(({ initEditorClient, stopEditorClient }) => {
      if (stopped) return;
      const manager: EditorStateManager = initEditorClient();
      stopClient = stopEditorClient;
      const client = getIntlayerClient();

      manager.currentLocale.set(client.locale as Locale);

      unsubscribeLocale = client.subscribe((newLocale) => {
        manager.currentLocale.set(newLocale as Locale);
      });

      unsubscribeLocaleRequest = manager.onLocaleChangeRequested(
        (requestedLocale) => {
          client.setLocale(requestedLocale);
          setLocaleInStorage(requestedLocale, client.isCookieEnabled);
        }
      );
    })
    .catch(() => {});

  return () => {
    stopped = true;
    unsubscribeLocale?.();
    unsubscribeLocaleRequest?.();
    stopClient?.();
    stopClient = null;
  };
};
