import { isEnabled } from '@intlayer/core/editor';
import type { EditorStateManager } from '@intlayer/editor';
import type { Locale } from '@intlayer/types/allLocales';
import { useContext, useEffect, useRef } from 'preact/hooks';
import { IntlayerClientContext } from '../client/IntlayerProvider';

/**
 * Initialises the Intlayer editor client singleton when the editor is enabled.
 * Syncs the current locale from the Intlayer context into the editor manager so
 * the editor always knows which locale the app is displaying.
 */
export const useEditor = () => {
  const { locale, setLocale } = useContext(IntlayerClientContext) ?? {};
  const managerRef = useRef<EditorStateManager | null>(null);
  // Read through refs: the subscription outlives the render that created it,
  // and the locale can change while the module loads
  const setLocaleRef = useRef(setLocale);
  setLocaleRef.current = setLocale;
  const localeRef = useRef(locale);
  localeRef.current = locale;

  useEffect(() => {
    if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) return;

    let unsubscribeLocaleRequest: (() => void) | null = null;
    // Set once the client started: a cancelled start must not stop the client
    // of another provider
    let stopClient: (() => void) | null = null;
    let isStopped = false;

    import('@intlayer/editor')
      .then(({ initEditorClient, stopEditorClient }) => {
        if (isStopped) return;

        const manager = initEditorClient();
        stopClient = stopEditorClient;
        managerRef.current = manager;

        if (localeRef.current) {
          manager.currentLocale.set(localeRef.current as Locale);
        }

        unsubscribeLocaleRequest = manager.onLocaleChangeRequested(
          (requestedLocale) => setLocaleRef.current?.(requestedLocale)
        );
      })
      .catch(() => {});

    return () => {
      isStopped = true;
      unsubscribeLocaleRequest?.();
      managerRef.current = null;
      stopClient?.();
    };
  }, []);

  useEffect(() => {
    if (
      process.env.INTLAYER_EDITOR_ENABLED === 'false' ||
      !locale ||
      !managerRef.current
    )
      return;

    managerRef.current.currentLocale.set(locale as Locale);
  }, [locale]);
};
