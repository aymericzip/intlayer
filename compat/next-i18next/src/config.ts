import type {
  defineConfig as UpstreamDefineConfig,
  normalizeConfig as UpstreamNormalizeConfig,
} from 'next-i18next';

/** One year, next-i18next's default `cookieMaxAge`. */
const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/** Identity helper that types a next-i18next App Router config. */
export const defineConfig: typeof UpstreamDefineConfig = (config) => config;

/**
 * Fills a next-i18next App Router config with its defaults, deriving the
 * languages from Next.js' `i18n` block when `supportedLngs` is absent.
 *
 * @throws When no fallback language or no supported language can be derived.
 */
export const normalizeConfig: typeof UpstreamNormalizeConfig = (userConfig) => {
  const supportedLngs = userConfig.supportedLngs ??
    userConfig.i18n?.locales?.filter((locale) => locale !== 'default') ?? [
      'en',
    ];
  const fallbackLng =
    userConfig.fallbackLng ??
    userConfig.i18n?.defaultLocale ??
    supportedLngs[0];

  if (!fallbackLng) {
    throw new Error(
      'next-i18next: fallbackLng (or i18n.defaultLocale) is required'
    );
  }
  if (supportedLngs.length === 0) {
    throw new Error(
      'next-i18next: supportedLngs (or i18n.locales) must contain at least one language'
    );
  }

  const defaultNS = userConfig.defaultNS ?? 'common';

  return {
    supportedLngs,
    fallbackLng,
    defaultNS,
    ns: userConfig.ns ?? [defaultNS],
    localeInPath: userConfig.localeInPath ?? true,
    localeParamName: userConfig.localeParamName ?? 'lng',
    hideDefaultLocale: userConfig.hideDefaultLocale ?? false,
    localePath: userConfig.localePath ?? '/locales',
    localeStructure: userConfig.localeStructure ?? '{{lng}}/{{ns}}',
    localeExtension: userConfig.localeExtension ?? 'json',
    cookieName: userConfig.cookieName ?? 'i18next',
    headerName: userConfig.headerName ?? 'x-i18next-current-language',
    cookieMaxAge: userConfig.cookieMaxAge ?? ONE_YEAR_IN_SECONDS,
    persistCookie: userConfig.persistCookie ?? true,
    cookieOptions: userConfig.cookieOptions ?? {},
    ignoredPaths: userConfig.ignoredPaths ?? ['/api', '/_next', '/static'],
    basePath: userConfig.basePath,
    pathnames: userConfig.pathnames,
    resources: userConfig.resources,
    resourceLoader: userConfig.resourceLoader,
    use: userConfig.use ?? [],
    i18nextOptions: userConfig.i18nextOptions ?? {},
    nonExplicitSupportedLngs: userConfig.nonExplicitSupportedLngs ?? false,
    i18n: userConfig.i18n,
    serializeConfig: userConfig.serializeConfig,
    reloadOnPrerender: userConfig.reloadOnPrerender,
  };
};

/**
 * `basePath` as a `/prefix` without trailing slash, or `''` when unset.
 *
 * @param basePath - Raw `basePath` option, e.g. `app/`.
 */
export const toBasePathPrefix = (basePath: string | undefined): string =>
  basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}` : '';
