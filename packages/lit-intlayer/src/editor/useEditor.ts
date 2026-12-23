import { isEnabled } from '@intlayer/core/editor';
import type { EditorStateManager } from '@intlayer/editor';
import type { Locale } from '@intlayer/types/allLocales';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { getIntlayerClient } from '../client/installIntlayer';
import { setLocaleInStorage } from '../client/useLocaleStorage';

/**
 * Syncs the client locale into the editor manager and applies the locales
 * requested by the editor. Returns a function stopping both subscriptions.
 */
const syncEditorLocale = (manager: EditorStateManager): (() => void) => {
  const client = getIntlayerClient();

  manager.currentLocale.set(client.locale as Locale);

  const unsubscribeLocale = client.subscribe((newLocale) => {
    manager.currentLocale.set(newLocale as Locale);
  });

  const unsubscribeLocaleRequest = manager.onLocaleChangeRequested(
    (requestedLocale) => {
      client.setLocale(requestedLocale);
      setLocaleInStorage(requestedLocale, client.isCookieEnabled);
    }
  );

  return () => {
    unsubscribeLocale();
    unsubscribeLocaleRequest();
  };
};

/** Loads the editor module, then starts its client. Returns the cleanup. */
const startEditor = (): (() => void) => {
  let isStopped = false;
  // Set once the client started: a cancelled start must not stop the client of
  // another host
  let stopClient: (() => void) | undefined;

  import('@intlayer/editor')
    .then(({ initEditorClient, stopEditorClient }) => {
      if (isStopped) return;

      const stopLocaleSync = syncEditorLocale(initEditorClient());

      stopClient = () => {
        stopLocaleSync();
        stopEditorClient();
      };
    })
    .catch(() => {});

  return () => {
    isStopped = true;
    stopClient?.();
    stopClient = undefined;
  };
};

/** Runs the editor client while its host is connected. */
class EditorController implements ReactiveController {
  private stopEditor: (() => void) | undefined;

  constructor(host: ReactiveControllerHost) {
    host.addController(this);
  }

  hostConnected(): void {
    this.stopEditor ??= startEditor();
  }

  hostDisconnected(): void {
    this.stopEditor?.();
    this.stopEditor = undefined;
  }
}

/**
 * Initialises the Intlayer visual editor client.
 *
 * Does nothing when `INTLAYER_EDITOR_ENABLED` is `"false"` or the editor
 * package reports that it is disabled.
 *
 * **Without a host** — starts the editor globally (not tied to any element
 * lifecycle). Returns a cleanup function. Called automatically by
 * `installIntlayer`; you only need this when you want to manage cleanup
 * manually.
 *
 * **With a host** — attaches an `EditorController` to the given
 * `ReactiveControllerHost` so the editor lifecycle follows the element's
 * connected/disconnected callbacks.
 *
 * @param host - Optional LitElement (or any ReactiveControllerHost).
 *
 * @example
 * ```ts
 * // Global (called automatically by installIntlayer)
 * const stopEditor = useEditor();
 *
 * // Element-scoped
 * class AppShell extends LitElement {
 *   constructor() {
 *     super();
 *     useEditor(this);
 *   }
 * }
 * ```
 */
export function useEditor(): () => void;
export function useEditor(host: ReactiveControllerHost): void;
export function useEditor(host?: ReactiveControllerHost): void | (() => void) {
  if (process.env.INTLAYER_EDITOR_ENABLED === 'false' || !isEnabled) {
    return host ? undefined : () => {};
  }

  if (!host) return startEditor();

  new EditorController(host);
}
