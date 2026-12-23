import { isEnabled } from '@intlayer/core/editor';
import type { EditorStateManager } from '@intlayer/editor';
import type { Locale } from '@intlayer/types/allLocales';
import { createSignal, onCleanup } from 'solid-js';
import { useIntlayerContext } from '../client';
import { createWatchEffect, onMounted } from '../solidCompat';

/**
 * Initialises the Intlayer editor client singleton when the editor is enabled.
 * Syncs the current locale from the Intlayer context into the editor manager so
 * the editor always knows which locale the app is displaying.
 */
export const useEditor = () => {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) return;

  const { locale, setLocale } = useIntlayerContext();
  const [manager, setManager] = createSignal<EditorStateManager | null>(null);

  // Set once the client started: a cancelled start must not stop the client of
  // another provider
  let stopClient: (() => void) | null = null;
  let isStopped = false;

  onMounted(() => {
    import('@intlayer/editor')
      .then(({ initEditorClient, stopEditorClient }) => {
        if (isStopped) return;

        const managerInstance = initEditorClient();
        stopClient = stopEditorClient;

        setManager(managerInstance);
      })
      .catch(() => {});
  });

  createWatchEffect(manager, (managerInstance) => {
    if (!managerInstance) return;

    return managerInstance.onLocaleChangeRequested(setLocale);
  });

  createWatchEffect(
    () => ({ managerInstance: manager(), currentLocale: locale() }),
    ({ managerInstance, currentLocale }) => {
      if (managerInstance && currentLocale) {
        managerInstance.currentLocale.set(currentLocale as Locale);
      }
    }
  );

  onCleanup(() => {
    isStopped = true;
    stopClient?.();
  });
};
