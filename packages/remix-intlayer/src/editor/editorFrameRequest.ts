import { editor, routing } from '@intlayer/config/built';

/**
 * Header added by `IntlayerEditor` to the client navigations made inside the
 * editor frame, which the browser does not report as frame loads.
 */
export const EDITOR_FRAME_HEADER = 'x-intlayer-editor';

/** Request headers deciding whether the content is rendered selectable. */
export const EDITOR_FRAME_VARY = `Sec-Fetch-Dest, ${EDITOR_FRAME_HEADER}`;

/**
 * Path the `intlayer()` middleware serves the declared dictionaries at: the
 * editor needs them to show and edit the content, and no bundler adds them to
 * the client.
 */
export const EDITOR_DICTIONARIES_PATH = `${(routing?.basePath ?? '').replace(/\/$/, '')}/_intlayer/editor/dictionaries`;

/** Whether the visual editor is enabled in the project. */
export const isEditorConfigured = (): boolean =>
  process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor?.enabled === true;

/**
 * Whether a request renders a page shown in a frame, which may be the one of
 * the visual editor. Its content is then rendered selectable.
 *
 * @param headers - Headers of the request.
 */
export const isEditorFrameRequest = (headers: Headers): boolean =>
  headers.get('sec-fetch-dest') === 'iframe' ||
  headers.has(EDITOR_FRAME_HEADER);
