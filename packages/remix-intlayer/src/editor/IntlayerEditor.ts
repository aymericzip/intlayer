import type { Locale } from '@intlayer/types/allLocales';
import { clientEntry, type EntryComponent, type Handle } from 'remix/component';
import { markEditorFrameRequests } from './markEditorFrameRequests';
import type { IntlayerEditorProps } from './types';

/** Editor client, loaded only when the page is shown in a frame. */
const loadEditor = () => import('@intlayer/editor/standalone');

/**
 * Connects the page to the visual editor and to Intlayer Studio, which show it
 * in a frame: its content can then be selected and edited. Renders nothing.
 * Place it once in the document, with the props of `getEditorProps()`:
 *
 * ```tsx
 * <IntlayerEditor {...getEditorProps()} />
 * ```
 *
 * The settings come from the server, so the browser never reads
 * `intlayer.config.ts`. Off outside a frame, and when `editor.enabled` is off.
 */
export const IntlayerEditor: EntryComponent<IntlayerEditorProps> = clientEntry(
  import.meta.url,
  function IntlayerEditor(handle: Handle<IntlayerEditorProps>) {
    let setEditorLocale: ((locale: string) => void) | undefined;

    const openLocale = (requestedLocale: string): void => {
      const page = handle.props.localePages?.find(
        ({ locale }) => locale === requestedLocale
      );

      if (!page || requestedLocale === handle.props.locale) return;

      for (const cookie of page.cookies) document.cookie = cookie;

      window.location.assign(page.href);
    };

    // Browser only: queued tasks never run on the server
    handle.queueTask(() => {
      const { settings } = handle.props;

      if (!settings || window.self === window.top) return;

      handle.signal.addEventListener('abort', markEditorFrameRequests());

      loadEditor()
        .then(({ createEditorClient, stopEditorClient }) => {
          if (handle.signal.aborted) return;

          const { dictionariesURL, ...configuration } = settings;
          const manager = createEditorClient({
            ...configuration,
            loadDictionaries: async () => (await fetch(dictionariesURL)).json(),
          });

          setEditorLocale = (locale) =>
            manager.currentLocale.set(locale as Locale);
          setEditorLocale(handle.props.locale);

          const stopLocaleRequests =
            manager.onLocaleChangeRequested(openLocale);

          handle.signal.addEventListener('abort', () => {
            setEditorLocale = undefined;
            stopLocaleRequests();
            stopEditorClient();
          });
        })
        .catch(() => {
          // `@intlayer/editor` is optional: the page works without it
        });
    });

    return () => {
      const { locale } = handle.props;

      // A client navigation can bring another locale
      if (setEditorLocale) handle.queueTask(() => setEditorLocale?.(locale));

      return null;
    };
  }
);
