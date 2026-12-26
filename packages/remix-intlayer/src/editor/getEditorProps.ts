import { editor, studio } from '@intlayer/config/built';
import { getLocalizedUrl } from '@intlayer/core/localization';
import { serializeLocaleCookies } from '../persistLocale';
import { getIntlayerState, requestStorage } from '../requestStorage';
import { useLocale } from '../useLocale';
import { EDITOR_DICTIONARIES_PATH } from './editorFrameRequest';
import type { IntlayerEditorProps } from './types';

/**
 * Props of the `IntlayerEditor` client entry of `remix-intlayer/editor` for
 * the request being handled. They only carry the settings of the editor when
 * the page is shown in a frame, so nothing is loaded for the visitors.
 *
 * @example
 * ```tsx
 * import { getEditorProps } from 'remix-intlayer';
 * import { IntlayerEditor } from 'remix-intlayer/editor';
 *
 * <body>
 *   {children}
 *   <IntlayerEditor {...getEditorProps()} />
 * </body>;
 * ```
 */
export const getEditorProps = (): IntlayerEditorProps => {
  const state = getIntlayerState();
  const locale = state?.locale ?? useLocale().locale;
  const url = requestStorage.getStore()?.url;

  if (!state?.isEditorFrame || !url) return { locale };

  return {
    settings: {
      editor,
      studio: { url: studio?.url },
      dictionariesURL: EDITOR_DICTIONARIES_PATH,
    },
    locale,
    localePages: state.availableLocales.map((availableLocale) => ({
      locale: availableLocale,
      href: getLocalizedUrl(`${url.pathname}${url.search}`, availableLocale),
      cookies: serializeLocaleCookies(availableLocale),
    })),
  };
};
