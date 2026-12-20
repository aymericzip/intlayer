import type { getLocalizedPath as UpstreamGetLocalizedPath } from 'next-i18next';
import { normalizeConfig, toBasePathPrefix } from './config';
import { toLocalizedPath } from './pathnames';

/**
 * The public path of an internal route in a language, with the locale prefix
 * and `basePath`: `getLocalizedPath('/contact', 'de', config)` →
 * `'/de/kontakt'`.
 */
export const getLocalizedPath: typeof UpstreamGetLocalizedPath = (
  path,
  language,
  userConfig
) => {
  const config = normalizeConfig(userConfig);
  const localizedPath = toLocalizedPath(
    path,
    language,
    config.localeInPath === true ? config.pathnames : undefined
  );
  const basePath = toBasePathPrefix(config.basePath);

  if (
    config.localeInPath !== true ||
    (config.hideDefaultLocale && language === config.fallbackLng)
  ) {
    return basePath && localizedPath === '/'
      ? basePath
      : `${basePath}${localizedPath}`;
  }

  return `${basePath}/${language}${localizedPath === '/' ? '' : localizedPath}`;
};
