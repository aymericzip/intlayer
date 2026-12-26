import type { EditorConfig } from '@intlayer/types/config';

/** Settings of the editor client, read on the server from the config. */
export type EditorSettings = {
  editor: EditorConfig;
  studio: { url?: string };
  /** URL of the declared dictionaries, sent to the editor. */
  dictionariesURL: string;
};

/** Page of a locale, opened when the editor asks for that locale. */
export type EditorLocalePage = {
  locale: string;
  href: string;
  /** `document.cookie` values that store the locale. */
  cookies: string[];
};

/**
 * Props of {@link IntlayerEditor}, returned by `getEditorProps` of
 * `remix-intlayer`: plain data, serialized into the page.
 */
export type IntlayerEditorProps = {
  /** Client settings. Absent outside a frame: the client never loads. */
  settings?: EditorSettings;
  /** Locale of the page. */
  locale: string;
  /** The page in each locale. */
  localePages?: EditorLocalePage[];
};
