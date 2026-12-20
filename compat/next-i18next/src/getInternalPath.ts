import type { getInternalPath as UpstreamGetInternalPath } from 'next-i18next';
import { normalizeConfig, toBasePathPrefix } from './config';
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
  const basePath = toBasePathPrefix(config.basePath);
  const path =
    basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))
      ? pathname.slice(basePath.length) || '/'
      : pathname;
  const segment = path.match(/^\/([^/]+)/)?.[1];

  let language =
    segment &&
    config.supportedLngs.find(
      (locale) => locale.toLowerCase() === segment.toLowerCase()
    );
  let rest = path;

  if (language) rest = path.slice(segment!.length + 1) || '/';
  else if (config.hideDefaultLocale) language = config.fallbackLng;
  if (!language) return { path };

  const pathnames = config.localeInPath === true ? config.pathnames : undefined;

  return {
    lng: language,
    path: toInternalPath(rest, language, pathnames) ?? rest,
  };
};
