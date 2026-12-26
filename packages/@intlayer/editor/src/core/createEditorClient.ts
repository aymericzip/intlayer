import type { EditorConfig } from '@intlayer/types/config';
import { defineIntlayerElements } from '../components';
import type { MessengerConfig } from './CrossFrameMessenger';
import {
  EditorStateManager,
  type LoadDictionaries,
} from './EditorStateManager';
import { getLocalEditorParentOrigin } from './getLocalEditorParentOrigin';
import {
  getGlobalEditorManager,
  setGlobalEditorManager,
} from './globalManager';

/** Sections of the Intlayer configuration the editor client reads. */
export type EditorClientConfiguration = {
  editor?: EditorConfig;
  studio?: { url?: string };
  /** Without a bundler, loads the dictionaries sent to the editor. */
  loadDictionaries?: LoadDictionaries;
};

const buildClientMessengerConfig = ({
  editor,
  studio,
}: EditorClientConfiguration): MessengerConfig => {
  // The editor/CMS origins are baked into the bundle at build time, so they can
  // diverge from the actual serving origin (e.g. a production build served on
  // localhost, or a preview deployment). A same-origin parent is always safe to
  // trust — same-origin content already has full script access to this frame —
  // so include the app's own origin to keep same-origin embeddings (like the
  // website playground embedding /demo) working regardless of the built URLs.
  const sameOrigin =
    typeof window !== 'undefined' ? window.location.origin : undefined;

  // A local editor may run on another port than the configured one
  const localEditorOrigin =
    typeof window !== 'undefined'
      ? getLocalEditorParentOrigin(
          editor?.url,
          window.location.ancestorOrigins?.[0]
        )
      : undefined;

  const allowedOrigins = [
    ...new Set(
      [editor?.url, studio?.url, sameOrigin, localEditorOrigin].filter(Boolean)
    ),
  ] as string[];

  return {
    allowedOrigins,
    postMessageFn: (payload: unknown, origin: string) => {
      if (typeof window === 'undefined') return;

      const isInIframe = window.self !== window.top;

      if (!isInIframe) return;
      window.parent?.postMessage(payload, origin);
    },
  };
};

/** Reference count — tracks how many providers have called initEditorClient. */
let _clientRefCount = 0;

/**
 * Initialize the Intlayer editor client singleton.
 * Safe to call multiple times — returns the existing manager if already initialized.
 * Increments a reference counter so nested providers don't destroy the manager
 * prematurely when the inner provider unmounts.
 *
 * @param configuration - Editor and Studio settings of the project.
 */
export const createEditorClient = (
  configuration: EditorClientConfiguration
): EditorStateManager => {
  _clientRefCount++;

  const existing = getGlobalEditorManager();
  if (existing) return existing;

  const manager = new EditorStateManager({
    mode: 'client',
    messenger: buildClientMessengerConfig(configuration),
    configuration: { editor: configuration.editor },
    loadDictionaries: configuration.loadDictionaries,
  });

  setGlobalEditorManager(manager);
  defineIntlayerElements();
  manager.start();

  return manager;
};

/**
 * Decrement the reference count and stop the global editor client singleton
 * only when the last provider unmounts.
 */
export const stopEditorClient = (): void => {
  _clientRefCount = Math.max(0, _clientRefCount - 1);

  if (_clientRefCount > 0) return;

  const manager = getGlobalEditorManager();
  manager?.stop();
  setGlobalEditorManager(null);
};
