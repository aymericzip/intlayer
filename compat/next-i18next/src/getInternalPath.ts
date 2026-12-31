import type { getInternalPath as UpstreamGetInternalPath } from 'next-i18next';
import { normalizeConfig, stripPrefix, toBasePathPrefix } from './config';
import { toInternalPath } from './pathnames';

/**
 * The language and internal route of a public path:
 * `getInternalPath('/de/kontakt', config)` → `{ lng: 'de', path: '/contact' }`.
 * `lng` is undefined when the path has no locale prefix (and is the default
 * language with `hideDefaultLocale`).
 */
export const getInternalPath: typeof UpstreamGetInternalPath = (
  pathname,
  userConfig
) => {
  const config = normalizeConfig(userConfig);
  const path = stripPrefix(pathname, toBasePathPrefix(config.basePath));
  const [, firstSegment = '', ...otherSegments] = path.split('/');
  const languageInPath = config.supportedLngs.find(
    (language) => language.toLowerCase() === firstSegment.toLowerCase()
  );
  const language =
    languageInPath ??
    (config.hideDefaultLocale ? config.fallbackLng : undefined);

  if (!language) return { path };

  const route = languageInPath ? `/${otherSegments.join('/')}` : path;
  const pathnames = config.localeInPath === true ? config.pathnames : undefined;

  return {
    lng: language,
    path: toInternalPath(route, language, pathnames) ?? route,
  };
};
