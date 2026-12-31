import type {
  NormalizedConfig,
  defineConfig as UpstreamDefineConfig,
  normalizeConfig as UpstreamNormalizeConfig,
} from 'next-i18next';

/** One year, next-i18next's default `cookieMaxAge`. */
export const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/** Values of the options that do not depend on another one. */
const DEFAULT_OPTIONS = {
  defaultNS: 'common',
  localeInPath: true,
  localeParamName: 'lng',
  hideDefaultLocale: false,
  nonExplicitSupportedLngs: false,
  ignoredPaths: ['/api', '/_next', '/static'],
  headerName: 'x-i18next-current-language',
  cookieName: 'i18next',
  cookieMaxAge: ONE_YEAR_IN_SECONDS,
  cookieOptions: {},
  persistCookie: true,
  localePath: '/locales',
  localeStructure: '{{lng}}/{{ns}}',
  localeExtension: 'json',
  use: [],
  i18nextOptions: {},
} satisfies Partial<NormalizedConfig>;

/** Identity helper that types a next-i18next App Router config. */
export const defineConfig: typeof UpstreamDefineConfig = (config) => config;

/**
 * Fills a next-i18next App Router config with its defaults, deriving the
 * languages from Next.js' `i18n` block when `supportedLngs` is absent.
 *
 * @throws When the config leaves no language to serve.
 */
export const normalizeConfig: typeof UpstreamNormalizeConfig = (userConfig) => {
  const { locales, defaultLocale } = userConfig.i18n ?? {};
  // `default` is the placeholder locale of Next.js' prefix-all setups.
  const nextLocales = locales?.filter((locale) => locale !== 'default');
  const supportedLngs = userConfig.supportedLngs ?? nextLocales ?? ['en'];
  const fallbackLng =
    userConfig.fallbackLng ?? defaultLocale ?? supportedLngs[0];

  if (!fallbackLng || supportedLngs.length === 0) {
    throw new Error(
      'next-i18next: no language configured, set supportedLngs and fallbackLng (or i18n.locales and i18n.defaultLocale)'
    );
  }

  const definedOptions = Object.fromEntries(
    Object.entries(userConfig).filter(([, value]) => value != null)
  ) as typeof userConfig;
  const options = { ...DEFAULT_OPTIONS, ...definedOptions };

  return {
    ...options,
    supportedLngs,
    fallbackLng,
    ns: options.ns ?? [options.defaultNS],
  } as NormalizedConfig;
};

/**
 * `basePath` as a `/prefix` without trailing slash, or `''` when unset.
 *
 * @param basePath - Raw `basePath` option, e.g. `app/`.
 */
export const toBasePathPrefix = (basePath: string | undefined): string =>
  basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}` : '';

/** Whether `path` is `prefix` or one of its descendants. */
export const isUnderPrefix = (path: string, prefix: string): boolean =>
  path === prefix || path.startsWith(`${prefix}/`);

/** `path` relative to `prefix`; unchanged when it is not under it. */
export const stripPrefix = (path: string, prefix: string): string =>
  prefix && isUnderPrefix(path, prefix)
    ? path.slice(prefix.length) || '/'
    : path;
