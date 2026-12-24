import type { AssetAPI } from '@intlayer/backend-contract/asset';

/**
 * Value of the `locale` search param that matches no locale: the backend then
 * serves the default file, whatever the locale cookie.
 */
const DEFAULT_FILE_LOCALE = 'default';

/**
 * URL of an asset in a given locale, whatever the locale cookie.
 *
 * @param publicUrl - URL of the asset, shared by every locale.
 * @param locale - Locale to serve, or the default file when omitted.
 */
export const getAssetLocaleUrl = (
  publicUrl: string,
  locale: string = DEFAULT_FILE_LOCALE
): string => `${publicUrl}?locale=${encodeURIComponent(locale)}`;

/**
 * URL showing the default file of an asset in Studio, where the locale cookie
 * of the member would pick another one.
 */
export const getAssetPreviewUrl = ({
  publicUrl,
  localizedFiles = [],
}: Pick<AssetAPI, 'publicUrl' | 'localizedFiles'>): string =>
  localizedFiles.length > 0 ? getAssetLocaleUrl(publicUrl) : publicUrl;
