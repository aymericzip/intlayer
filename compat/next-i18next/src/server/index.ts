import { log } from '@intlayer/config/built';
import { CYAN, MAGENTA } from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { createInstance } from '@intlayer/i18next';
// Self-reference, so `withNextI18n` can alias it to `readNextRootParam`
import { readRootParam } from '@intlayer/next-i18next/server/root-param';
import type { i18n as I18nInstance, Resource } from 'i18next';
import type { I18nConfig, NormalizedConfig } from 'next-i18next';
import type {
  createServerI18next as UpstreamCreateServerI18next,
  generateI18nStaticParams as UpstreamGenerateI18nStaticParams,
  getResources as UpstreamGetResources,
  getT as UpstreamGetT,
  initServerI18next as UpstreamInitServerI18next,
} from 'next-i18next/server';
import { getLocale } from 'next-intlayer/server';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { normalizeConfig } from '../config';
import { findSupportedMatch } from '../languageDetector';

export type { ServerI18next } from 'next-i18next/server';

/** A server config and the i18n instance created from it on first use. */
type ServerState = {
  config: NormalizedConfig;
  instance: I18nInstance | undefined;
};

type GetTOptions = Parameters<typeof UpstreamGetT>[1];

const createState = (userConfig: I18nConfig): ServerState => ({
  config: normalizeConfig(userConfig),
  instance: undefined,
});

/** Process-wide holder of the `initServerI18next` config, shared across bundles. */
const SHARED_STATE_KEY = Symbol.for('next-i18next.server');

const sharedState = ((globalThis as Record<symbol, unknown>)[
  SHARED_STATE_KEY
] ??= { state: undefined }) as { state: ServerState | undefined };

const getSharedState = (): ServerState => {
  if (!sharedState.state) {
    throw new Error(
      'next-i18next: server i18n is not initialized. Call initServerI18next(config) before the first getT() in this process, or use createServerI18next(config) and import getT from its result, which needs no initialization.'
    );
  }
  return sharedState.state;
};

/** Warns once that loading options are moot: dictionaries are compiled. */
const warnIgnoredLoadingOptions = (config: NormalizedConfig): void => {
  if (process.env.NODE_ENV !== 'development') return;
  if (!config.resources && !config.resourceLoader && config.use.length === 0) {
    return;
  }

  getAppLogger({ log })(
    `${colorize('next-i18next/server', CYAN)}: the ${colorize('`resources`', CYAN)}, ${colorize('`resourceLoader`', CYAN)} and ${colorize('`use`', CYAN)} options are ignored with ${colorize('@intlayer/next-i18next', MAGENTA)} — translations are served from the compiled intlayer dictionaries.`
  );
};

/**
 * The i18n instance of a server state, created once with the config's
 * namespaces and i18next options. No resource is loaded: dictionaries are
 * compiled by intlayer.
 */
const getStateInstance = (state: ServerState): I18nInstance => {
  if (state.instance) return state.instance;

  const { config } = state;
  const { i18nextOptions, defaultNS, fallbackLng } = config;
  warnIgnoredLoadingOptions(config);

  const instance = createInstance({
    nonExplicitSupportedLngs: config.nonExplicitSupportedLngs,
    supportedLngs: config.supportedLngs,
    fallbackLng,
    ns: config.ns,
    defaultNS,
    fallbackNS: defaultNS,
    ...i18nextOptions,
    interpolation: { escapeValue: false, ...i18nextOptions.interpolation },
    lng: fallbackLng,
  });
  // Synchronous with the compat: it only marks the instance initialized.
  void instance.init();

  state.instance = instance;
  return instance;
};

/** The supported language matching `value`, if it is a string. */
const matchSupported = (
  value: unknown,
  config: NormalizedConfig
): string | undefined =>
  typeof value === 'string'
    ? findSupportedMatch(
        value,
        config.supportedLngs,
        config.nonExplicitSupportedLngs
      )
    : undefined;

/**
 * The request language: the `localeParamName` root param (Next.js 16, or 15
 * with `experimental.rootParams`, through `withNextI18n`), then the proxy's
 * `headerName` header, then the `cookieName` cookie, then the locale
 * next-intlayer resolves (`x-intlayer-locale` header, locale cookie,
 * `Accept-Language`, default locale), then `fallbackLng`. Cached per request.
 */
const detectLanguage = cache(
  async (config: NormalizedConfig): Promise<string> => {
    const fromRoute = matchSupported(
      await readRootParam(config.localeParamName),
      config
    );
    if (fromRoute) return fromRoute;

    const fromHeader = (await headers()).get(config.headerName);
    if (fromHeader) return fromHeader;

    const fromCookie = matchSupported(
      (await cookies()).get(config.cookieName)?.value,
      config
    );
    if (fromCookie) return fromCookie;

    return matchSupported(await getLocale(), config) ?? config.fallbackLng;
  }
);

/** `getT` bound to one server state. */
const getTWith = async (
  state: ServerState,
  namespace?: string | string[],
  options: GetTOptions = {}
) => {
  const { config } = state;
  const language = options.lng || (await detectLanguage(config));
  const instance = getStateInstance(state);
  const resolvedNamespace = namespace
    ? Array.isArray(namespace)
      ? namespace[0]
      : namespace
    : config.defaultNS;

  return {
    t: instance.getFixedT(language, resolvedNamespace, options.keyPrefix),
    i18n: instance,
    lng: language,
  };
};

/**
 * Registers the config used by the module-level `getT`. Call it once at
 * module scope, before the first `getT()`; calling it again replaces the
 * config and keeps the shared instance. Returns the server API bound to it.
 */
export const initServerI18next: typeof UpstreamInitServerI18next = (
  userConfig
) => {
  if (sharedState.state) {
    sharedState.state.config = normalizeConfig(userConfig);
  } else {
    sharedState.state = createState(userConfig);
  }

  return { getT, getResources, generateI18nStaticParams };
};

/**
 * Translation function for Server Components, layouts and
 * `generateMetadata`, in the request language (or `options.lng`).
 *
 * @example
 * ```tsx
 * import { getT } from 'next-i18next/server';
 *
 * const Page = async () => {
 *   const { t } = await getT('home');
 *   return <h1>{t('heading')}</h1>;
 * };
 * ```
 */
export const getT = (async (
  namespace?: string | string[],
  options?: GetTOptions
) =>
  // Async so a missing initServerI18next rejects, as upstream does.
  getTWith(getSharedState(), namespace, options)) as typeof UpstreamGetT;

/**
 * The resources held by an i18n instance, filtered by namespace and
 * language, for `I18nProvider`.
 *
 * With intlayer, dictionaries are compiled into the bundle, so the instance
 * store stays empty and nothing is serialized into the page.
 */
export const getResources: typeof UpstreamGetResources = (
  i18n,
  namespaces,
  languages
) => {
  const resources: Resource = {};
  const store = (i18n.store as { data?: Resource } | undefined)?.data ?? {};
  const namespaceFilter = namespaces ? new Set(namespaces) : undefined;
  const languageFilter = languages ? new Set(languages) : undefined;

  for (const language of Object.keys(store)) {
    if (languageFilter && !languageFilter.has(language)) continue;

    resources[language] = {};
    for (const namespace of Object.keys(store[language]!)) {
      if (!namespaceFilter || namespaceFilter.has(namespace)) {
        resources[language]![namespace] = store[language]![namespace]!;
      }
    }
  }

  return resources;
};

/** `generateStaticParams` entries for every supported language. */
const getStaticParams = <ParamName extends string>({
  supportedLngs,
  localeParamName,
}: NormalizedConfig): Record<ParamName, string>[] =>
  supportedLngs.map(
    (language) => ({ [localeParamName]: language }) as Record<ParamName, string>
  );

/**
 * Params for `generateStaticParams`, one per supported language, keyed by
 * `localeParamName` (default `lng`).
 */
export const generateI18nStaticParams: typeof UpstreamGenerateI18nStaticParams =
  () => getStaticParams(getSharedState().config);

/**
 * Binds the server API to a config without `initServerI18next`, so it does
 * not depend on module evaluation order.
 *
 * @example
 * ```ts
 * // i18n.server.ts
 * export const { getT, getResources, generateI18nStaticParams } =
 *   createServerI18next(i18nConfig);
 * ```
 */
export const createServerI18next: typeof UpstreamCreateServerI18next = (
  userConfig
) => {
  const state = createState(userConfig);

  return {
    getT: ((namespace?: string | string[], options?: GetTOptions) =>
      getTWith(state, namespace, options)) as typeof UpstreamGetT,
    getResources,
    generateI18nStaticParams: () => getStaticParams(state.config),
  };
};
