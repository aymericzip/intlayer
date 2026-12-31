import type {
  AnalyticsConfig,
  AuthConfig,
  CustomAuthConfig,
  StudioConfig,
  CustomIntlayerConfig,
  CustomRoutingConfig,
  EditorConfig,
  InternationalizationConfig,
  IntlayerConfig,
  LiveContentConfig,
  LogConfig,
  LogFunctions,
  RoutingConfig,
} from '@intlayer/types/config';
import {
  ANALYTICS_CROSS_DOMAIN,
  ANALYTICS_DEVICE_SIGNATURE,
  ANALYTICS_ENABLED,
  ANALYTICS_FLUSH_INTERVAL,
  ANALYTICS_SAMPLE_RATE,
} from '../defaultValues/analytics';
import { APPLICATION_URL, BACKEND_URL } from '../defaultValues/auth';
import { EDITOR_URL, IS_ENABLED, PORT } from '../defaultValues/editor';
import {
  DEFAULT_LOCALE,
  LOCALES,
  REQUIRED_LOCALES,
  STRICT_MODE,
} from '../defaultValues/internationalization';
import { LIVE_CONTENT, LIVE_CONTENT_PORT } from '../defaultValues/liveContent';
import { MODE, PREFIX } from '../defaultValues/log';
import {
  BASE_PATH,
  ENABLE_PROXY,
  ROUTING_MODE,
  STORAGE,
} from '../defaultValues/routing';
import {
  STUDIO_ENABLED,
  STUDIO_URL,
  DICTIONARY_PRIORITY_STRATEGY,
} from '../defaultValues/studio';
import { getApplicationURLs } from '../utils/applicationDomain';
import { getStorageAttributes } from '../utils/getStorageAttributes';
import { syncBackendURL } from '../utils/syncBackendURL';

// ---------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------

/**
 * Browser-safe subset of {@link IntlayerConfig}.
 *
 * Excludes server-only fields (`system`, `content`, `build`, `compiler`,
 * `dictionary`, `ai`) and `auth.clientSecret`, which must never be shipped to
 * the browser.
 *
 * `auth.clientId` is kept: it is the **public** project key, used by
 * `@intlayer/analytics` to identify the project when exchanging it for a
 * short-lived ingest token. It grants nothing on its own — every credentialed
 * backend call needs the secret, which only ever exists server-side.
 */
export type BrowserIntlayerConfig = {
  internationalization: Pick<
    InternationalizationConfig,
    'locales' | 'defaultLocale'
  >;
  routing: RoutingConfig;
  auth: PublicAuthConfig;
  editor: EditorConfig;
  studio: StudioConfig;
  liveContent: LiveContentConfig;
  analytics: AnalyticsConfig;
  log: Pick<LogConfig, 'mode' | 'prefix'>;
};

/**
 * {@link AuthConfig} without `clientSecret`: what may reach a public asset.
 */
export type PublicAuthConfig = Omit<AuthConfig, 'clientSecret'>;

/**
 * Drops `clientSecret` from an auth section.
 *
 * Destructured rather than picked so that any future public field of
 * {@link AuthConfig} is carried over, while the secret stays excluded by
 * construction.
 *
 * @param auth - The full auth section.
 * @returns The auth section without its secret.
 */
export const toPublicAuthConfig = (auth: AuthConfig): PublicAuthConfig => {
  const { clientSecret: _clientSecret, ...publicAuth } = auth;

  return publicAuth;
};

declare global {
  interface Window {
    /** Browser-safe Intlayer configuration injected by a build plugin or `installIntlayer`. */
    INTLAYER_CONFIG?: BrowserIntlayerConfig;
  }
}

// ---------------------------------------------------------------------------
// Shared field builders (browser-safe — no Node.js APIs)
//
// These functions are re-used by both `buildBrowserConfiguration` (browser)
// and `buildConfigurationFields` (server) to avoid duplication.
// ---------------------------------------------------------------------------

/**
 * Build the internationalization section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied internationalization config.
 * @returns A fully-defaulted {@link InternationalizationConfig}.
 */
export const buildInternationalizationFields = (
  customConfiguration?: Partial<InternationalizationConfig>
): InternationalizationConfig => ({
  /**
   * Locales available in the application
   *
   * Default: ['en']
   *
   */
  locales: customConfiguration?.locales ?? LOCALES,

  /**
   * Locales required by TypeScript to ensure strong implementations of internationalized content using typescript.
   *
   * Default: []
   *
   * If empty, all locales are required in `strict` mode.
   *
   * Ensure required locales are also defined in the `locales` field.
   */
  requiredLocales:
    customConfiguration?.requiredLocales ??
    customConfiguration?.locales ??
    REQUIRED_LOCALES,

  /**
   * Ensure strong implementations of internationalized content using typescript.
   * - If set to "strict", the translation `t` function will require each declared locales to be defined. If one locale is missing, or if a locale is not declared in your config, it will throw an error.
   * - If set to "inclusive", the translation `t` function will require each declared locales to be defined. If one locale is missing, it will throw a warning. But will accept if a locale is not declared in your config, but exist.
   * - If set to "loose", the translation `t` function will accept any existing locale.
   *
   * Default: "inclusive"
   */
  strictMode: customConfiguration?.strictMode ?? STRICT_MODE,

  /**
   * Default locale of the application for fallback
   *
   * Default: 'en'
   */
  defaultLocale: customConfiguration?.defaultLocale ?? DEFAULT_LOCALE,
});

/**
 * Build the routing section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied routing config.
 * @returns A fully-defaulted {@link RoutingConfig}.
 */
export const buildRoutingFields = (
  customConfiguration?: Partial<CustomRoutingConfig>
): RoutingConfig => {
  const storage = customConfiguration?.storage ?? STORAGE;

  return {
    /**
     * URL routing mode for locale handling
     *
     * Controls how locales are represented in application URLs:
     * - 'prefix-no-default': Prefix all locales except the default locale (default)
     *    - en → /dashboard
     *    - fr → /fr/dashboard
     *
     * - 'prefix-all': Prefix all locales including the default locale
     *    - en → /en/dashboard
     *    - fr → /fr/dashboard
     *
     * - 'search-params': Use search parameters for locale handling
     *    - en → /dashboard?locale=en
     *    - fr → /fr/dashboard?locale=fr
     *
     * - 'no-prefix': No locale prefixing in URLs
     *    - en → /dashboard
     *    - fr → /dashboard
     *
     * Default: 'prefix-no-default'
     */
    mode: customConfiguration?.mode ?? ROUTING_MODE,

    /**
     * Enables the Intlayer locale-routing proxy (middleware).
     *
     * When enabled, the build-tool integration (e.g. the `intlayer()` Vite plugin)
     * automatically wires the locale-detection / redirect / rewrite middleware in
     * development, preview, and production SSR.
     *
     * - `undefined` (auto, default): the proxy runs, but development and preview
     *   servers ignore the stored locale (cookie / header) as a redirect source.
     * - `true`: full proxy behaviour in every environment.
     * - `false`: no locale routing; the proxy is not registered.
     *
     * Default: undefined (auto)
     */
    enableProxy: customConfiguration?.enableProxy ?? ENABLE_PROXY,

    /**
     * Configuration for storing the locale in the client (localStorage or sessionStorage)
     *
     * If false, the locale will not be stored by the middleware.
     * If true, the locale storage will consider all default values. (cookie and header)
     *
     * Default: ['cookie', 'header']
     *
     */
    storage: getStorageAttributes(storage),

    /**
     * Base path of the application URL
     *
     * Default: ''
     *
     * Example:
     * - If the application is hosted at https://example.com/my-app
     * - The base path is '/my-app'
     * - The URL will be https://example.com/my-app/en
     * - If the base path is not set, the URL will be https://example.com/en
     */
    basePath: customConfiguration?.basePath ?? BASE_PATH,

    /**
     * Custom URL rewriting rules that override the default routing mode for specific paths.
     * Allows you to define locale-specific paths that differ from the standard routing behavior.
     * Supports dynamic route parameters using `[param]` syntax.
     *
     * Default: undefined
     *
     * Example:
     * ```typescript
     * rewrite: {
     *   "/about": {
     *     en: "/about",
     *     fr: "/a-propos",
     *   },
     *   "/product/[slug]": {
     *     en: "/product/[slug]",
     *     fr: "/produit/[slug]",
     *   },
     * }
     * ```
     *
     * Note:
     * - The rewrite rules take precedence over the default `mode` behavior.
     * - If a path matches a rewrite rule, the localized path from the rewrite configuration will be used.
     * - Dynamic route parameters are supported using bracket notation (e.g., `[slug]`, `[id]`).
     * - Works with both Next.js and Vite applications.
     */
    rewrite: customConfiguration?.rewrite,

    /**
     * Maps locales to specific domain hostnames for domain-based routing.
     *
     * Default: undefined
     */
    domains: customConfiguration?.domains,
  };
};

/**
 * Port written in a URL (`http://localhost:4000` → 4000), if any.
 */
const getExplicitPort = (url: string | undefined): number | undefined => {
  if (!url) return undefined;

  try {
    const { port } = new URL(url);

    return port ? Number(port) : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Build the auth section of the Intlayer configuration.
 *
 * Returns the **full** {@link AuthConfig}, `clientSecret` included. The
 * browser-safe {@link BrowserIntlayerConfig} and the built configuration
 * omit the secret.
 *
 * `clientId` / `clientSecret` are never inferred from the environment: the
 * configuration file is the single source of truth. A project that wants to
 * authenticate from its `.env` file must wire the variables explicitly, e.g.
 * `clientId: process.env.INTLAYER_CLIENT_ID`. Commenting those lines out is
 * therefore enough to disable every credentialed behaviour (remote dictionary
 * fetching, CMS access) even when the variables remain defined in the
 * environment.
 *
 * @param customConfiguration - Partial user-supplied auth config.
 * @returns A fully-defaulted {@link AuthConfig}.
 */
export const buildAuthFields = (
  customConfiguration?: CustomAuthConfig &
    Pick<AuthConfig, 'otherApplicationURLs'>
): AuthConfig => {
  const [applicationURL, ...otherApplicationURLs] =
    getApplicationURLs(customConfiguration);

  return {
    clientId: customConfiguration?.clientId,
    clientSecret: customConfiguration?.clientSecret,
    applicationURL: applicationURL ?? APPLICATION_URL,
    ...(otherApplicationURLs.length > 0 && { otherApplicationURLs }),
    backendURL: customConfiguration?.backendURL || BACKEND_URL,
  };
};

/**
 * Build the visual editor section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied editor config.
 * @returns A fully-defaulted {@link EditorConfig}.
 */
export const buildEditorFields = (
  customConfiguration?: Partial<EditorConfig>
): EditorConfig => ({
  enabled: customConfiguration?.enabled ?? IS_ENABLED,
  url: customConfiguration?.url || EDITOR_URL,
  port: customConfiguration?.port ?? PORT,
});

/**
 * Build the Studio section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied Studio config.
 * @returns A fully-defaulted {@link StudioConfig}.
 */
export const buildStudioFields = (
  customConfiguration?: Partial<StudioConfig>
): StudioConfig => ({
  enabled: customConfiguration?.enabled ?? STUDIO_ENABLED,
  url: customConfiguration?.url || STUDIO_URL,
  backendURL: customConfiguration?.backendURL || BACKEND_URL,
  dictionaryPriorityStrategy:
    customConfiguration?.dictionaryPriorityStrategy ??
    DICTIONARY_PRIORITY_STRATEGY,
});

/**
 * Build the Live Content section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied Live Content config.
 * @returns A fully-defaulted {@link LiveContentConfig}.
 */
export const buildLiveContentFields = (
  customConfiguration?: Partial<LiveContentConfig>
): LiveContentConfig => ({
  enabled: customConfiguration?.enabled ?? LIVE_CONTENT,
  url: customConfiguration?.url,
  port:
    customConfiguration?.port ??
    getExplicitPort(customConfiguration?.url) ??
    LIVE_CONTENT_PORT,
});

/**
 * Build the analytics section of the Intlayer configuration.
 *
 * Analytics is opt-out: `enabled` defaults to `true`, so installing the
 * optional `@intlayer/analytics` package is enough to turn it on. The runtime
 * additionally requires a project key (`auth.clientId`) for attribution
 * before collecting anything.
 *
 * An explicit `enabled` value always wins, so a project whose package manager
 * hides the package from the project root can still opt back in.
 *
 * `analytics.auth` is left out: only the backend reads it, never the browser.
 *
 * @param customConfiguration - Partial user-supplied analytics config.
 * @param isPackageInstalled - Whether `@intlayer/analytics` is installed in the
 *   project. Browser callers cannot resolve packages and pass `true`, letting
 *   the runtime dynamic `import()` fail silently when it is absent.
 * @returns A fully-defaulted {@link AnalyticsConfig}.
 */
export const buildAnalyticsFields = (
  customConfiguration?: Partial<AnalyticsConfig>,
  isPackageInstalled = true
): AnalyticsConfig => ({
  /**
   * Enables analytics collection (page views, content exposures, A/B events).
   *
   * Default: true, as soon as `@intlayer/analytics` is installed.
   */
  enabled:
    customConfiguration?.enabled ?? (ANALYTICS_ENABLED && isPackageInstalled),

  /**
   * Milliseconds between automatic batched flushes to the backend.
   *
   * Default: 20000
   */
  flushInterval: customConfiguration?.flushInterval ?? ANALYTICS_FLUSH_INTERVAL,

  /**
   * Fraction of sessions to record, from 0 (none) to 1 (all).
   *
   * Default: 1
   */
  sampleRate: customConfiguration?.sampleRate ?? ANALYTICS_SAMPLE_RATE,

  /**
   * Reads the traits of the device to recognize the members of the project.
   *
   * Default: false
   */
  deviceSignature:
    customConfiguration?.deviceSignature ?? ANALYTICS_DEVICE_SIGNATURE,

  /**
   * Shares the visit between the subdomains of the site.
   *
   * Default: false
   */
  crossDomain: customConfiguration?.crossDomain ?? ANALYTICS_CROSS_DOMAIN,
});

/**
 * Binds a custom log function to its owner, so logger instances whose methods
 * read their state from `this` (e.g. pino, used as `fastify.log`) keep working
 * once the method is detached and called on its own.
 *
 * @param logFunctions - The object holding the custom log functions.
 * @param level - The log function to bind.
 * @returns The bound function, or `undefined` when not provided.
 */
export const bindLogFunction = <Level extends keyof LogFunctions>(
  logFunctions: LogFunctions | undefined,
  level: Level
): LogFunctions[Level] =>
  logFunctions?.[level]?.bind(logFunctions) as LogFunctions[Level];

/**
 * Build the log section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied log config.
 * @param logFunctions - Optional custom log function overrides (server-only).
 * @returns A fully-defaulted {@link LogConfig}.
 */
export const buildLogFields = (
  customConfiguration?: Partial<LogConfig>,
  logFunctions?: LogFunctions
): LogConfig => ({
  /**
   * Indicates if the logger is enabled
   *
   * Default: 'prefix-no-default'
   *
   * If 'default', the logger is enabled and can be used.
   * If 'verbose', the logger will be enabled and can be used, but will log more information.
   * If 'disabled', the logger is disabled and cannot be used.
   */
  mode: customConfiguration?.mode ?? MODE,

  /**
   * Prefix of the logger
   *
   * Default: '[intlayer]'
   *
   * The prefix of the logger.
   */
  prefix: customConfiguration?.prefix ?? PREFIX,

  /**
   * Functions to log
   */
  error: bindLogFunction(logFunctions, 'error'),
  log: bindLogFunction(logFunctions, 'log'),
  info: bindLogFunction(logFunctions, 'info'),
  warn: bindLogFunction(logFunctions, 'warn'),
});

// ---------------------------------------------------------------------------
// Browser configuration builders
// ---------------------------------------------------------------------------

/**
 * Build a browser-safe {@link BrowserIntlayerConfig} from a raw user config.
 *
 * Applies defaults for every field and strips all server-only or sensitive
 * information (`system`, `content`, `build`, `compiler`, `dictionary`, `ai`,
 * `auth.clientSecret`). The public `auth.clientId` is kept — see
 * {@link BrowserIntlayerConfig}.
 *
 * This is the browser counterpart of `buildConfigurationFields`. It is safe
 * to call in browser environments because it has no Node.js dependencies.
 *
 * @param customConfig - Optional partial user-supplied Intlayer config.
 * @returns A browser-safe configuration object ready for `window.INTLAYER_CONFIG`.
 *
 * @example
 * ```ts
 * import { buildBrowserConfiguration } from '@intlayer/config/client';
 *
 * window.INTLAYER_CONFIG = buildBrowserConfiguration({
 *   internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
 * });
 * ```
 */
export const buildBrowserConfiguration = (
  customConfig?: CustomIntlayerConfig
): BrowserIntlayerConfig => {
  const { auth, studio } = syncBackendURL({
    auth: customConfig?.auth,
    studio: customConfig?.studio,
  });
  const { locales, defaultLocale } = buildInternationalizationFields(
    customConfig?.internationalization
  );
  const routing = buildRoutingFields(customConfig?.routing);
  const analytics = buildAnalyticsFields(customConfig?.analytics);
  const { mode, prefix } = buildLogFields(customConfig?.log);

  return {
    internationalization: { locales, defaultLocale },
    routing,
    auth: toPublicAuthConfig(buildAuthFields(auth)),
    editor: buildEditorFields(customConfig?.editor),
    studio: buildStudioFields(studio),
    liveContent: buildLiveContentFields(customConfig?.liveContent),
    analytics,
    log: { mode, prefix },
  };
};

/**
 * Extract a {@link BrowserIntlayerConfig} from an already-built full
 * {@link IntlayerConfig}.
 *
 * Used by build plugins (`vite-intlayer`, `withIntlayer`) which already hold
 * the full server-side config and need to inject the browser-safe subset at
 * compile time via a bundler `define`.
 *
 * @param config - A fully-built server-side Intlayer configuration.
 * @returns The browser-safe subset of that configuration.
 */
export const extractBrowserConfiguration = (
  config: IntlayerConfig
): BrowserIntlayerConfig => {
  return {
    internationalization: {
      locales: config.internationalization.locales,
      defaultLocale: config.internationalization.defaultLocale,
    },
    routing: {
      mode: config.routing.mode,
      enableProxy: config.routing.enableProxy,
      storage: config.routing.storage,
      basePath: config.routing.basePath,
      rewrite: config.routing.rewrite,
    },
    auth: toPublicAuthConfig(config.auth),
    editor: config.editor,
    studio: config.studio,
    liveContent: config.liveContent,
    analytics: buildAnalyticsFields(config.analytics),
    log: {
      mode: config.log.mode,
      prefix: config.log.prefix,
    },
  };
};
