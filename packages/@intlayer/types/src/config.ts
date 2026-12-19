import type { AiProviderModelMap } from './aiModels';
import type { Locale } from './allLocales';
import type {
  ContentAutoTransformation,
  DictionaryFormat,
  DictionaryLocation,
  Fill,
} from './dictionary';
import type { ExperimentsConfig, FlagsConfig } from './flag';
import type { LocalesValues, StrictModeLocaleMap } from './module_augmentation';
import type { Plugin } from './plugin';

export type * from './aiModels';

/**
 * Structural type for schema validation, compatible with Zod and other
 * schema libraries that implement safeParse. Avoids a hard dependency on Zod.
 */
export type ConfigSchema = {
  safeParse(data: unknown): {
    success: boolean;
    data?: unknown;
    error?: unknown;
  };
};

export type StrictMode = 'strict' | 'inclusive' | 'loose';

type Protocol = 'http' | 'https';

type URLPath = `/${string}`;

type OptionalURLPath = `/${string}` | '';

// Localhost: STRICTLY requires a port
type LocalhostURL = `${Protocol}://localhost:${number}${OptionalURLPath}`;
// IP Address: Start with number, allows optional port
// (Heuristic: Starts with a number, contains dots)
type IPUrl =
  | `${Protocol}://${number}.${string}${OptionalURLPath}`
  | `${Protocol}://${number}.${string}:${number}${OptionalURLPath}`;

// Standard Domain: Requires at least one dot to rule out plain "localhost"
// (Heuristic: starts with non-number string, contains dot)
type DomainURL = `${Protocol}://${string}.${string}${OptionalURLPath}`;

export type URLType = LocalhostURL | IPUrl | DomainURL | (string & {});

/**
 * Configuration for internationalization settings
 */
export type InternationalizationConfig = {
  /**
   * Locales available in the application
   *
   * Default: [Locales.ENGLISH]
   *
   * You can define a list of available locales to support in the application.
   */
  locales: Locale[];

  /**
   * Locales required by TypeScript to ensure strong implementations of internationalized content using typescript.
   *
   * Default: []
   *
   * If empty, all locales are required in `strict` mode.
   *
   * Ensure required locales are also defined in the `locales` field.
   */
  requiredLocales: Locale[];

  /**
   * Ensure strong implementations of internationalized content using typescript.
   * - If set to "strict", the translation `t` function will require each declared locales to be defined. If one locale is missing, or if a locale is not declared in your config, it will throw an error.
   * - If set to "inclusive", the translation `t` function will require each declared locales to be defined. If one locale is missing, it will throw a warning. But will accept if a locale is not declared in your config, but exist.
   * - If set to "loose", the translation `t` function will accept any existing locale.
   *
   * Default: "inclusive"
   */
  strictMode: StrictMode;

  /**
   * Default locale of the application for fallback
   *
   * Default: Locales.ENGLISH
   *
   * Used to specify a fallback locale in case no other locale is set.
   */
  defaultLocale: Locale;
};

export type CookiesAttributes = {
  /**
   * Type of the storage
   *
   * The type of the storage. It can be 'cookie'.
   */
  type: 'cookie';
  /**
   * Cookie name to store the locale information
   *
   * Default: 'INTLAYER_LOCALE'
   *
   * The cookie key where the locale information is stored.
   */
  name?: string;
  /**
   * Cookie domain to store the locale information
   *
   * Default: undefined
   *
   * Define the domain where the cookie is available. Defaults to
   * the domain of the page where the cookie was created.
   */
  domain?: string;
  /**
   * Cookie path to store the locale information
   *
   * Default: undefined
   *
   * Define the path where the cookie is available. Defaults to '/'
   */
  path?: string;
  /**
   * Cookie secure to store the locale information
   *
   * Default: undefined
   *
   * A Boolean indicating if the cookie transmission requires a
   * secure protocol (https). Defaults to false.
   */
  secure?: boolean;
  /**
   * Cookie httpOnly to store the locale information
   *
   * Default: undefined
   *
   * The cookie httpOnly where the locale information is stored.
   */
  httpOnly?: boolean;
  /**
   * Cookie sameSite to store the locale information
   *
   * Default: undefined
   *
   * Asserts that a cookie must not be sent with cross-origin requests,
   * providing some protection against cross-site request forgery
   * attacks (CSRF)
   */
  sameSite?: 'strict' | 'lax' | 'none';

  /**
   * Cookie expires to store the locale information
   *
   * Default: undefined
   *
   * Define when the cookie will be removed:
   * - a `number` is interpreted as **days from the time of creation**;
   * - a `Date` instance (or an ISO date string, e.g. produced when the
   *   configuration is serialized) is interpreted as an **absolute moment**.
   *
   * If omitted, the cookie becomes a session cookie. When `maxAge` is set it
   * takes precedence over `expires`.
   */
  expires?: Date | number | string | undefined;
  /**
   * Cookie max-age to store the locale information
   *
   * Default: undefined
   *
   * Define the cookie lifetime in seconds from the time of creation
   * (e.g. `60 * 60 * 24 * 365` for one year). Takes precedence over
   * `expires` when both are set.
   */
  maxAge?: number;
};

export type StorageAttributes = {
  /**
   * Storage type where the locale is stored
   *
   * Determines whether the locale is persisted in `localStorage` (across sessions)
   * or `sessionStorage` (cleared when the browser session ends) or `header` (from the request header).
   */
  type: 'localStorage' | 'sessionStorage' | 'header';

  /**
   * Storage key to store the locale information
   *
   * Default: 'INTLAYER_LOCALE'
   *
   * The key name used in the client storage to save the locale.
   */
  name?: string;
};

/**
 * Cookie attributes after the config-build normalization step.
 *
 * The user-facing `expires` (days / `Date` / ISO string) and `maxAge` (seconds)
 * are merged into a single, serialization-safe `expires` field so the client
 * runtime stays minimal:
 * - `number` → seconds from cookie creation (relative);
 * - `string` → an absolute expiry as an ISO date string.
 */
export type ProcessedCookieAttributes = {
  domain?: string;
  path?: string;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
  expires?: number | string;
};

/**
 * Pre-computed storage attributes derived from `RoutingConfig.storage`.
 * Computed at config-build time to avoid repeated processing at runtime.
 */
export type ProcessedStorageAttributes = {
  cookies?: {
    name: string;
    attributes: ProcessedCookieAttributes;
  }[];
  localStorage?: {
    name: string;
  }[];
  sessionStorage?: {
    name: string;
  }[];
  headers?: {
    name: string;
  }[];
};

export type RewriteRule<T extends string = string> = {
  canonical: T;
  localized: StrictModeLocaleMap<string>;
};

export type RewriteRules = {
  rules: RewriteRule[];
};

export type RewriteObject = {
  /**
   * Used for client-side URL generation (e.g., getLocalizedUrl).
   * Patterns are usually stripped of locale prefixes as the core logic handles prefixing.
   */
  url: RewriteRules;
  /**
   * Used for Next.js middleware / proxy.
   * Patterns usually include [locale] or :locale to match incoming full URLs.
   */
  nextjs?: RewriteRules;
  /**
   * Used for Vite proxy middleware.
   */
  vite?: RewriteRules;
};

/**
 * Route segment holding the locale in route patterns. `Suggested` lists the
 * segments of a router, suggested by editors; any other one is accepted.
 */
export type LocaleRouteSegment<Suggested extends string = never> =
  | Suggested
  | (string & {});

/**
 * Locale segments of TanStack Router: optional `{-$locale}`
 * (`prefix-no-default`), required `$locale` or `{$locale}` (`prefix-all`).
 */
export type TanStackLocaleRouteSegment = '{-$locale}' | '$locale' | '{$locale}';

/**
 * Configuration for routing behaviors
 */
export type RoutingConfig = {
  /**
   * Rewrite the URLs to a localized path
   *
   * Example:
   * ```ts
   *  // ...
   *  routing: {
   *    rewrite: nextjsRewrite({
   *      '[locale]/about': {
   *        fr: '[locale]/a-propos'
   *      }
   *    })
   *  }
   * ```
   */
  rewrite?: Record<URLPath, StrictModeLocaleMap<URLPath>> | RewriteObject;

  /**
   * URL routing mode for locale handling
   *
   * Controls how locales are represented in application URLs:
   * - 'prefix-no-default': Prefix all locales except the default locale
   * - 'prefix-all': Prefix all locales including the default locale
   * - 'no-prefix': No locale prefixing in URLs
   * - 'search-params': Use search parameters for locale handling
   *
   * Examples with defaultLocale = 'en':
   * - 'prefix-no-default': /dashboard (en) or /fr/dashboard (fr)
   * - 'prefix-all': /en/dashboard (en) or /fr/dashboard (fr)
   * - 'no-prefix': /dashboard (locale handled via other means)
   * - 'search-params': /dashboard?locale=fr
   *
   * Note: This setting do not impact the cookie, or locale storage management.
   *
   * Default: 'prefix-no-default'
   */
  mode: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';

  /**
   * Enables the Intlayer locale-routing proxy (middleware).
   *
   * The build-tool integration (e.g. the `intlayer()` Vite plugin) wires the
   * locale-detection / redirect / rewrite middleware in development, preview,
   * and production SSR. This option controls how much of that behaviour is
   * active:
   *
   * - `undefined` (auto, default) — the proxy runs, but while a development or
   *   preview server is serving the app it stays URL-driven: the locale held in
   *   storage (cookie / header) is not used as a redirect source. Locale
   *   prefixes still resolve (`/en` still redirects to `/`), the locale is
   *   still persisted onto responses, and `Accept-Language` detection still
   *   applies. In production the proxy behaves exactly as with `true`.
   * - `true` — full proxy behaviour in every environment, storage-driven
   *   redirects included.
   * - `false` — no locale routing at all. The Vite plugin does not register the
   *   proxy, and the Next.js `intlayerProxy` middleware becomes a pass-through.
   *   Use it when you want to handle locale routing yourself, or when your
   *   routing mode does not require a proxy.
   *
   * Default: undefined (auto)
   */
  enableProxy?: boolean;

  /**
   * Pre-computed storage attributes derived from the raw `storage` input.
   * Populated at config-build time by `getStorageAttributes(rawStorage)`.
   * Use this at runtime instead of re-processing the raw storage config.
   */
  storage: ProcessedStorageAttributes;

  /**
   * Base path for application URLs
   *
   * Default: ''
   *
   * Defines the base path where the application is accessible from.
   */
  basePath?: string;

  /**
   * Maps locales to specific domain hostnames for domain-based routing.
   * When a locale is mapped to a domain, URLs generated for that locale
   * will use that domain as the base URL (absolute URL), and no locale
   * prefix will be added to the path (the domain itself implies the locale).
   *
   * Default: undefined
   *
   * Example:
   * ```ts
   * domains: {
   *   en: 'intlayer.org',
   *   zh: 'intlayer.cn',
   * }
   * ```
   */
  domains?: Partial<Record<LocalesValues, string>>;
};

/**
 * Raw storage input accepted in the user-facing config (`intlayer.config.ts`).
 * Converted to {@link ProcessedStorageAttributes} during config build.
 *
 * Configuration for storing the locale in the client (localStorage or sessionStorage)
 *
 * If false, the locale will not be stored by the middleware.
 * If true, the locale storage will consider all default values.
 *
 * Default: ['cookie', 'header]
 *
 * Note: Check out GDPR compliance for cookies. See https://gdpr.eu/cookies/
 * Note: useLocale hook includes a prop to disable the cookie storage.
 * Note: Even if storage is disabled, the middleware will still detect the locale from the request header (1- check for `x-intlayer-locale`, 2- fallback to the `accept-language`).
 *
 * Recommendation:
 * - Config both localStorage and cookies for the storage of the locale if you want to support GDPR compliance.
 * - Disable the cookie storage by default on the useLocale hook by waiting for the user to consent to the cookie storage.
 */
export type RoutingStorageInput =
  | false
  | 'cookie'
  | 'localStorage'
  | 'sessionStorage'
  | 'header'
  | CookiesAttributes
  | StorageAttributes
  | (
      | 'cookie'
      | 'localStorage'
      | 'sessionStorage'
      | 'header'
      | CookiesAttributes
      | StorageAttributes
    )[];

/**
 * User-facing routing configuration (accepted in `intlayer.config.ts`).
 */
export type CustomRoutingConfig = Omit<RoutingConfig, 'storage'> & {
  storage?: RoutingStorageInput;
};

/**
 * Credentials connecting the project to the Intlayer platform (CMS, Live
 * Sync, Database, analytics, flags).
 */
export type AuthConfig = {
  /**
   * Public key of the project. With `clientSecret`, authenticates the Intlayer
   * packages with the backend using OAuth2. Analytics also uses it alone, as a
   * public key, to identify the project from the browser.
   *
   * Create a key from the project page of the CMS: https://app.intlayer.org/project
   *
   * Example: `process.env.INTLAYER_CLIENT_ID`
   *
   * Default: `undefined`
   */
  clientId?: string;

  /**
   * Secret paired with `clientId`. Grants project-wide access to the backend:
   * load it from an environment variable, never commit it. It is never written
   * to the built configuration that bundlers inline.
   *
   * Example: `process.env.INTLAYER_CLIENT_SECRET`
   *
   * Default: `undefined`
   */
  clientSecret?: string;

  /**
   * URL of the application. Restricts the origins allowed to talk to the
   * application (visual editor, CMS preview) for security reasons.
   *
   * Default: `undefined`
   */
  applicationURL?: URLType;
};

/**
 * Configuration of the visual editor.
 */
export type EditorConfig = {
  /**
   * Indicates if the application interacts with the visual editor.
   *
   * In any case, the editor can only be enabled by the visual editor.
   * Disabling the editor for specific environments is a way to enforce
   * security.
   *
   * Usage:
   * ```js
   * {
   *   editor: {
   *     enabled: process.env.NODE_ENV !== 'production',
   *   },
   * };
   * ```
   *
   * Default: `false`
   */
  enabled: boolean;

  /**
   * Public URL of the visual editor.
   *
   * Default: `'http://localhost:8000'`
   */
  url?: URLType;

  /**
   * Port of the visual editor server.
   *
   * Default: `8000`
   */
  port: number;
};

/**
 * Configuration of the Intlayer CMS: where it runs and how its dictionaries
 * merge with the local ones.
 */
export type CmsConfig = {
  /**
   * Loads the dictionaries of the CMS at build time. Needs `auth.clientId`
   * and `auth.clientSecret`.
   *
   * Default: `true`
   */
  enabled: boolean;

  /**
   * URL of the Intlayer CMS. Change it when you self-host the CMS.
   *
   * Default: `'https://app.intlayer.org'`
   */
  url?: URLType;

  /**
   * URL of the Intlayer backend API. Change it when you self-host the CMS.
   *
   * Default: `'https://back.intlayer.org'`
   */
  backendURL?: URLType;

  /**
   * Strategy applied when a dictionary exists both locally and in the CMS and
   * a field is defined in both.
   *
   * - `'local_first'`: the local field wins.
   * - `'distant_first'`: the CMS field wins.
   *
   * Default: `'local_first'`
   */
  dictionaryPriorityStrategy: 'local_first' | 'distant_first';
};

/**
 * Configuration of Live Sync: pushes CMS changes to running applications
 * without a rebuild.
 */
export type LiveSyncConfig = {
  /**
   * Updates open pages when content changes in the CMS. A build without Live
   * Sync drops its code from the bundle.
   *
   * Default: `false`
   */
  enabled: boolean;

  /**
   * Origin of `intlayer live`, without path: the live routes are always under
   * `/_intlayer`. Leave it unset with the proxy mode
   * (`intlayer live 3000:4143`): pages use their own origin. Set it when
   * `intlayer live` runs on its own port (`http://localhost:4000`), and for
   * React Native: `intlayer live` then listens on the port of this URL.
   *
   * Default: `undefined` (origin of the page)
   */
  url?: URLType;

  /**
   * Port `intlayer live` listens on when started without ports (no proxy).
   * Set it only when `url` is not the address `intlayer live` listens on,
   * such as behind a reverse proxy.
   *
   * Default: the port of `url`, else `4000`
   */
  port: number;
};

/**
 * Configuration for Intlayer analytics (`@intlayer/analytics`).
 *
 * Analytics is **opt-out**: `enabled` defaults to `true`, so installing the
 * optional `@intlayer/analytics` package is enough to start collecting.
 * Nothing is collected while the package is absent, or while no project key
 * (`auth.clientId`) is configured for attribution.
 */
export type AnalyticsConfig = {
  /**
   * Enables analytics collection (page views, content exposures, A/B events).
   *
   * Default: true — effective as soon as the optional `@intlayer/analytics`
   * package is installed, and resolved to `false` while it is not.
   *
   * When `false`, the whole `@intlayer/analytics` integration is
   * dead-code-eliminated from the application bundle.
   *
   * Usage:
   * ```js
   * {
   *  // Other configurations
   *  analytics: {
   *   enabled: process.env.NODE_ENV === 'production',
   *  }
   * };
   * ```
   */
  enabled: boolean;

  /**
   * Milliseconds between automatic batched flushes to the backend.
   *
   * Default: 20000
   */
  flushInterval: number;

  /**
   * Fraction of sessions to record, from 0 (none) to 1 (all). Sampling is
   * deterministic per session so recorded sessions report all of their events.
   *
   * Default: 1
   */
  sampleRate: number;
};

export enum AiProviders {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  MISTRAL = 'mistral',
  DEEPSEEK = 'deepseek',
  GEMINI = 'gemini',
  OLLAMA = 'ollama',
  OPENROUTER = 'openrouter',
  ALIBABA = 'alibaba',
  FIREWORKS = 'fireworks',
  GROQ = 'groq',
  HUGGINGFACE = 'huggingface',
  BEDROCK = 'bedrock',
  GOOGLEVERTEX = 'googlevertex',
  GOOGLEGENERATIVEAI = 'googlegenerativeai',
  TOGETHERAI = 'togetherai',
  LMSTUDIO = 'lmstudio',
  MOONSHOTAI = 'moonshotai',
}

export type CommonAiConfig = {
  /**
   *  temperature
   *
   * The temperature to use for the AI features of Intlayer.
   * The temperature controls the randomness of the AI's responses.
   * A higher temperature will make the AI more creative and less predictable.
   *
   * Example: 0.1
   */
  temperature?: number;

  /**
   * API key
   *
   * Use your own OpenAI API key to use the AI features of Intlayer.
   * If you don't have an OpenAI API key, you can get one for free at https://openai.com/api/.
   *
   */
  apiKey?: string;

  /**
   * Application context
   *
   * The context of the application to use for the AI features of Intlayer.
   *
   * Example: 'This is a website for a company that sells products online.'
   */
  applicationContext?: string;

  /**
   * Base URL
   *
   * The base URL to use for the AI features of Intlayer.
   *
   * Example: 'https://api.openai.com/v1'
   */
  baseURL?: string;

  /**
   * Data serialization
   *
   * The data serialization format to use for the AI features of Intlayer.
   *
   * Default: 'json'
   */
  dataSerialization?: 'json' | 'toon';
};

type AiProviderConfig<Provider extends AiProviders> = {
  /**
   * AI provider
   *
   * Example: 'openai'
   */
  provider: Provider | `${Provider}`;

  /**
   * API model
   *
   * The model to use for the AI features of Intlayer. Known models of the
   * selected provider are suggested, any other model id is accepted.
   *
   * Example: 'gpt-5.6-terra'
   */
  model?: AiProviderModelMap[`${Provider}`];
};

/**
 * One member per provider, so `model` suggests the models of the selected
 * `provider`. The generic member of `AiConfig` keeps any provider/model pair
 * valid.
 */
type AiConfigUnion = {
  [Provider in AiProviders]: AiProviderConfig<Provider>;
}[AiProviders];

export type AiConfig = CommonAiConfig &
  (
    | AiConfigUnion
    | {
        provider?: AiProviders | `${AiProviders}`;

        /**
         * API model
         *
         * The model to use for the AI features of Intlayer.
         *
         * Example: 'claude-haiku-5-5'
         */
        model?: string;
      }
  );

export type BuildConfig = {
  /**
   * Indicates the mode of the build
   *
   * Default: 'auto'
   *
   * If 'auto', the build will be enabled automatically when the application is built.
   * If 'manual', the build will be set only when the build command is executed.
   *
   * Can be used to disable dictionaries build, for instance when execution on Node.js environment should be avoided.
   */
  mode: 'auto' | 'manual';

  /**
   * Indicates if the build should be optimized
   *
   * Default: undefined
   *
   * If true, the build will be optimized.
   * If false, the build will not be optimized.
   *
   * Intlayer will replace all calls of dictionaries to optimize chunking. That way the final bundle will import only the dictionaries that are used.
   * All imports will stay as static import to avoid async processing when loading the dictionaries.
   *
   * Note:
   * - Intlayer will replace all call of `useIntlayer` with the defined mode by the `importMode` option.
   * - Intlayer will replace all call of `getIntlayer` with `getDictionary`.
   * - This option relies on the `@intlayer/babel` and `@intlayer/swc` plugins.
   * - Ensure all keys are declared statically in the `useIntlayer` calls. e.g. `useIntlayer('navbar')`.
   */
  optimize?: boolean;

  /**
   * Indicates the mode of import to use for the dictionaries.
   *
   * Available modes:
   * - "static": The dictionaries are imported statically.
   *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionary`.
   * - "dynamic": The dictionaries are imported dynamically in a synchronous component using the suspense API.
   *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionaryDynamic`.
   * - "fetch": The dictionaries are imported dynamically using the live sync API.
   *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionaryDynamic`.
   *   Fetch mode will use the live sync API to fetch the dictionaries. If the API call fails, the dictionaries will be imported dynamically as "dynamic" mode.
   *
   * Default: "static"
   *
   * By default, when a dictionary is loaded, it imports content for all locales as it's imported statically.
   *
   * Note:
   * - Dynamic imports rely on Suspense and may slightly impact rendering performance.
   * - If desabled all locales will be loaded at once, even if they are not used.
   * - This option relies on the `@intlayer/babel` and `@intlayer/swc` plugins.
   * - Ensure all keys are declared statically in the `useIntlayer` calls. e.g. `useIntlayer('navbar')`.
   * - This option will be ignored if `optimize` is disabled.
   * - This option will not impact the `getIntlayer`, `getDictionary`, `useDictionary`, `useDictionaryAsync` and `useDictionaryDynamic` functions. You can still use them to refine you code on manual optimization.
   * - The "fetch" allows to sync the dictionaries to the live sync server.
   * - Require static key to work. Example of invalid code: `const navbarKey = "my-key"; useIntlayer(navbarKey)`.
   *
   * @deprecated Use `dictionary.importMode` instead.
   */
  importMode?: 'static' | 'dynamic' | 'fetch';

  /**
   * Minify the dictionaries to reduce the bundle size.
   *
   * Default: false
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   * - This option will be ignore if `editor.enabled` is true.
   * - If there is edge cases where the minification is not working properly, the dictionary will be not minified.
   */
  minify: boolean;

  /**
   * Purge the unused keys in a dictionaries
   *
   * Default: false
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   */
  purge: boolean;

  /**
   * Group the per-locale dictionary chunks by the code-split boundary that uses
   * them, so a lazily loaded page fetches its content in one request.
   *
   * Default: true
   *
   * Without grouping, a dictionary imported dynamically gets its own chunk per
   * locale, and a page assembled from many components issues dozens of small
   * requests. Dictionaries reached from several boundaries move to a shared
   * chunk, so no page ships another page's content.
   *
   * Note:
   * - Only applies to dictionaries using `importMode: 'dynamic'`.
   * - Only applies to the client build, and only when bundling (not in dev).
   * - Collections and variants are not grouped: each entry (and a
   *   collection's metadata index) keeps its own chunk, loaded on demand.
   * - Disable it to let the bundler chunk dictionaries on its own.
   */
  chunkGrouping: boolean;

  /**
   * Load a dictionary together with the chunk that uses it, instead of fetching
   * it once that chunk renders.
   *
   * Default: true
   *
   * The generated entry point requests the browsing locale as it evaluates, so
   * the request leaves with the chunk that needs it — on a router's `import()`
   * of a route, including a preload on hover — instead of once the consuming
   * component renders. Readers then usually render synchronously instead of
   * suspending, so navigating no longer flashes a loading state. Only the
   * resolved locale is requested, so a page still downloads exactly the
   * language it renders.
   *
   * In Vite production builds, statically resolved lazy imports start loading
   * their dictionary chunks alongside the code and wait for their own loader
   * maps to be ready. During development, each dictionary starts loading when
   * its entry module evaluates.
   *
   * Note:
   * - Only applies to dictionaries using `importMode: 'dynamic'`.
   * - Only applies to the client build; the server keeps loading on demand.
   * - Collections and variants keep loading on demand, since the targeted
   *   entry is only known at the call site.
   * - Not applied by Metro-based bundlers.
   */
  dictionariesPreload: boolean;

  /**
   * Pattern to traverse the code to optimize.
   *
   * Allows to avoid to traverse the code that is not relevant to the optimization.
   * Improve build performance.
   *
   * Default: ['**\/*.{js,ts,mjs,cjs,jsx,tsx}', '!**\/node_modules/**']
   *
   * Example: `['src/**\/*.{ts,tsx}', '../ui-library/**\/*.{ts,tsx}', '!**\/node_modules/**']`
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   * - Use glob pattern.
   */
  traversePattern: string[];

  /**
   * Output format of the dictionaries
   *
   * Default: ['cjs', 'esm']
   *
   * The output format of the dictionaries. It can be either 'cjs' or 'esm'. Even if dictionaries are written in JSON, entry point to access the dictionaries are generated.
   * This function will use the output format defined using this option.
   * The default format is 'cjs' as it allows better interoperability with other libraries, scripts, and applications. But some build tools, such as Vite, require ES modules.
   */
  outputFormat: ('cjs' | 'esm')[];

  /**
   * Indicates if the cache should be enabled
   *
   * Default: true
   *
   * If true, the cache will be enabled.
   * If false, the cache will not be enabled.
   */
  cache: boolean;

  /**
   * Require function
   *
   * In some environments, as VSCode extension, the require function should be set relatively to the project root to work properly.
   *
   * Default: undefined
   *
   * If undefined, the require function will be set to the default require function.
   * If defined, the require function will be set to the defined require function.
   *
   * Example:
   * ```js
   * {
   *   require: require
   * }
   * ```
   */
  require?: NodeJS.Require;

  /**
   * Indicates if the build should check TypeScript types
   *
   * Default: false
   *
   * If true, the build will check TypeScript types and log errors.
   * Note: This can slow down the build.
   */
  checkTypes: boolean;
};

export type CompilerConfig = {
  /**
   * Indicates if the compiler should be enabled.
   * If 'build-only', the compiler will be skipped during development mode to speed up start times.
   *
   * Default: false
   */
  enabled: boolean | 'build-only';

  /**
   * Prefix for the extracted dictionary keys.
   * Default: ''
   */
  dictionaryKeyPrefix?: string;

  /**
   * Pattern to traverse the code to optimize.
   *
   * Allows to avoid to traverse the code that is not relevant to the optimization.
   * Improve build performance.
   *
   * Default: ['**\/*.{ts,tsx,jsx,js,cjs,mjs,svelte,vue}', '!**\/node_modules/**']
   *
   * Example: `['src/**\/*.{ts,tsx}', '../ui-library/**\/*.{ts,tsx}', '!**\/node_modules/**']`
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   * - Use glob pattern.
   *
   * @deprecated use build.traversePattern instead
   */
  transformPattern?: string | string[];

  /**
   * Pattern to exclude from the optimization.
   *
   * Allows to exclude files from the optimization.
   *
   * Default: ['**\/node_modules/**']
   *
   * Example: `['**\/node_modules/**', '!**\/node_modules/react/**']`
   *
   * @deprecated use build.traversePattern instead
   */
  excludePattern?: string | string[];

  /**
   * Defines the output files path. Replaces `outputDir`.
   *
   * - `./` paths are resolved relative to the component directory.
   * - `/` paths are resolved relative to the project root (`baseDir`).
   *
   * - Including the `{{locale}}` variable in the path will trigger the generation of separate dictionaries per locale.
   *
   * Example:
   * ```ts
   * {
   *   // Create Multilingual .content.ts files close to the component
   *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
   *
   *   // output: './{{fileName}}{{extension}}', // Equivalent using template string
   * }
   * ```
   *
   * ```ts
   * {
   *   // Create centralize per-locale JSON at the root of the project
   *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
   *
   *   // output: '/locales/{{locale}}/{{key}}.content.json', // Equivalent using template string
   * }
   * ```
   *
   * ```ts
   * {
   *   // Create per-locale JSON files with locale-specific output paths
   *   output: {
   *     en: ({ fileName, locale }) => `${fileName}.${locale}.content.json`,
   *     fr: '{{fileName}}.{{locale}}.content.json',
   *     es: false, // skip this locale
   *   },
   * }
   * ```
   *
   * Variable list:
   *   - `fileName`: The name of the file.
   *   - `key`: The key of the content.
   *   - `locale`: The locale of the content.
   *   - `extension`: The extension of the file.
   *   - `componentFileName`: The name of the component file.
   *   - `componentExtension`: The extension of the component file.
   *   - `format`: The format of the dictionary.
   *   - `componentFormat`: The format of the component dictionary.
   *   - `componentDirPath`: The directory path of the component.
   */
  output?: Fill;

  /**
   * Indicates if the metadata should be saved in the file.
   *
   * If true, the compiler will not save the metadata of the dictionaries.
   *
   * If true:
   *
   * ```json
   * {
   *   "key": "value"
   * }
   * ```
   *
   * If false:
   *
   * ```json
   * {
   *   "key": "value",
   *   "content": {
   *     "key": "value"
   *   }
   * }
   * ```
   *
   * Default: false
   *
   * Note: Useful if used with loadJSON plugin
   *
   */
  noMetadata?: boolean;

  /**
   * Indicates if the components should be saved after being transformed.
   *
   * If true, the compiler will replace the original files with the transformed files.
   * That way, the compiler can be run only once to transform the app, and then it can be removed.
   *
   * Default: false
   */
  saveComponents: boolean;

  /**
   * Attributes extracted on every element, on top of the built-in
   * `title`, `description`, `placeholder`, `alt`, `aria-label` and `label`.
   *
   * Example: `['subtitle', 'tooltip']`
   */
  extractAttributes?: string[];

  /**
   * Also extract the prose-like string props of components
   * (`<SettingsRow description="Shown in the sidebar" />`): two words or
   * more, on a capitalized element, outside identifier and style props
   * (`className`, `variant`, `href`, `*Id`, `data-*`, `on*`…).
   *
   * Default: false
   */
  extractComponentProps?: boolean;

  /**
   * Reuse the extraction of a component when neither its source, the
   * compiler configuration nor its content declaration changed since the last
   * build. Results are stored in `.intlayer/cache/compiler`.
   *
   * Default: true
   */
  cache?: boolean;
};

/**
 * Custom configuration that can be provided to override default settings
 */
/**
 * Index declared on a table: a list of field paths (`['price']`), or an object
 * to make it unique. A unique index on a translatable field applies per locale.
 */
export type DatabaseTableIndex =
  | string[]
  | {
      fields: string[];
      unique?: boolean;
    };

/**
 * Auto-fill options of a table: which locales the AI fills, and how.
 */
export type DatabaseAutoFillOptions = {
  /**
   * Locales to fill. Default: every locale of the project.
   */
  locales?: Locale[];
  /**
   * `'complete'` fills missing translations only; `'review'` also proposes
   * changes to existing ones. Same meaning as for dictionaries.
   */
  mode?: 'complete' | 'review';
  /**
   * Overwrite translations written by hand when the source changes.
   *
   * Default: `false`
   */
  overwriteManual?: boolean;
};

/**
 * Named relation that `include` can load.
 *
 * - Direct: `{ field: 'authorId' }`, where `authorId` is an `id()` field of
 *   this table.
 * - Inverse: `{ table: 'comment', field: 'postId' }`, the records of `comment`
 *   whose `postId` references this one.
 */
export type DatabaseRelationConfig = {
  /**
   * Table holding the reference, for an inverse relation.
   */
  table?: string;
  /**
   * Reference field (`id()`) carrying the relation.
   */
  field: string;
};

/**
 * Variants accepted by the records of a table (A/B tests, campaigns,
 * per-tenant overrides).
 *
 * `true` accepts any named variant and object variants.
 */
export type DatabaseVariantsConfig =
  | boolean
  | {
      /**
       * Allowed named variants. Omitted: any name.
       */
      names?: string[];
      /**
       * Accept object variants (`{ tenant: 'school1' }`).
       *
       * Default: `false`
       */
      objects?: boolean;
    };

/**
 * What the public token reads from a table, applied by the backend.
 */
export type DatabasePublicReadConfig = {
  /**
   * Filter of the readable records (filter DSL of `db.<table>.list`). The
   * backend adds it to every public read: a client can narrow it, never widen
   * it.
   *
   * Example: `{ status: 'published' }`
   */
  where?: Record<string, unknown>;
  /**
   * Top-level fields the public token reads. The others are never returned,
   * and filtering, sorting or selecting on them is refused.
   *
   * Default: every field
   */
  fields?: string[];
};

/** Operation an end user may run on the records they own. */
export type DatabaseOwnerOperation = 'read' | 'insert' | 'update' | 'delete';

/**
 * Ownership rule of a table: each record belongs to the end user whose id is
 * in `field`. Needs `database.auth`.
 */
export type DatabaseOwnerConfig = {
  /**
   * Indexed `z.string()` field holding the `sub` of the owner's token. Set by
   * the backend on insert, never writable with a user token.
   */
  field: string;
  /**
   * Operations allowed on the records the user owns.
   */
  allow: DatabaseOwnerOperation[];
  /**
   * Top-level fields the user may write. Required when `allow` holds
   * `insert` or `update`: the other fields (a moderation `status`…) are
   * written with the server access key only.
   */
  writableFields?: string[];
};

/**
 * JSON Web Token issuer trusted for end users, usually the application's
 * authentication provider (Better Auth `jwt` plugin, Clerk, Firebase Auth,
 * Supabase Auth, Auth0…).
 */
export type DatabaseJwtConfig = {
  /**
   * URL of the public keys (JWKS) of the issuer.
   *
   * Example: `'https://example.com/api/auth/jwks'`
   */
  jwksURL: string;
  /**
   * Expected `iss` claim, compared exactly.
   */
  issuer: string;
  /**
   * Expected `aud` claim, compared exactly.
   */
  audience: string;
};

/**
 * End-user authentication of Intlayer Database: lets the browser and native
 * apps write the records an ownership rule (`owner`) gives them.
 */
export type DatabaseAuthConfig = {
  /**
   * Trusted issuer. Several during a change of authentication provider.
   */
  jwt: DatabaseJwtConfig | DatabaseJwtConfig[];
};

/**
 * Options of a table declared in `database.tables`. Its shape comes from the
 * zod schema of the same key in `schemas`.
 */
export type DatabaseTableConfig = {
  /**
   * Indexes, created as real indexes once the table uses dedicated storage.
   */
  indexes?: DatabaseTableIndex[];
  /**
   * Translate multilingual fields with AI after each write.
   *
   * Default: `false`
   */
  autoFill?: boolean | DatabaseAutoFillOptions;
  /**
   * Allow reading the table from the browser with the public token. `true`
   * opens every record and every field; the object form restricts both.
   *
   * Default: `false`
   */
  publicRead?: boolean | DatabasePublicReadConfig;
  /**
   * Ownership rule: end users read and write their own records directly,
   * authenticated by `database.auth`.
   */
  owner?: DatabaseOwnerConfig;
  /**
   * Named relations available to `include`.
   */
  relations?: Record<string, DatabaseRelationConfig>;
  /**
   * Record variants.
   *
   * Default: `false`
   */
  variants?: DatabaseVariantsConfig;
  /**
   * Keys of the dictionary tags attached to the table, to group and filter
   * tables in the CMS.
   */
  tags?: string[];
};

/**
 * Intlayer Database configuration.
 */
export type DatabaseConfig = {
  /**
   * Tables to materialize, keyed by their schema name in `schemas`.
   */
  tables?: Record<string, DatabaseTableConfig>;
  /**
   * End-user authentication, for the tables with an `owner` rule.
   */
  auth?: DatabaseAuthConfig;
  /**
   * Directory of migration files, relative to the project root.
   *
   * Default: `'./db/migrations'`
   */
  migrationsDir?: string;
  /**
   * Module exporting the `query` and `mutation` functions, relative to the
   * project root. They are called with `functions.<name>()` of
   * `@intlayer/db`, on the server and in the browser alike.
   *
   * Example: `'./src/db/functions.ts'`
   */
  functions?: string;
};

export type CustomIntlayerConfig = {
  /**
   * Configuration file(s) this one inherits from, merged under it.
   *
   * - A path, resolved from this file's directory, or a package specifier
   *   resolved from there through the package's `exports`.
   * - With several presets, later ones override earlier ones.
   * - Objects are deep merged; arrays are replaced, not concatenated.
   * - Paths inside a preset (e.g. `content.contentDir`) are resolved from the
   *   inheriting project's `baseDir`.
   *
   * Example: `preset: '../../shared/intlayer.config.ts'` or
   * `preset: '@acme/shared/intlayer-config'`
   */
  preset?: string | string[];

  /**
   * Custom internationalization configuration
   */
  internationalization?: Partial<InternationalizationConfig>;

  /**
   * Custom dictionary configuration
   */
  dictionary?: Partial<DictionaryConfig>;

  /**
   * Custom routing configuration
   */
  routing?: Partial<CustomRoutingConfig>;

  /**
   * Custom content configuration
   */
  content?: Partial<ContentConfig>;

  /**
   * Credentials connecting the project to the Intlayer platform.
   *
   * Example:
   * ```ts
   * {
   *  auth: {
   *   clientId: process.env.INTLAYER_CLIENT_ID,
   *   clientSecret: process.env.INTLAYER_CLIENT_SECRET,
   *  },
   * }
   * ```
   */
  auth?: Partial<AuthConfig>;

  /**
   * Visual editor configuration
   */
  editor?: Partial<EditorConfig>;

  /**
   * Intlayer CMS configuration
   */
  cms?: Partial<CmsConfig>;

  /**
   * Live Sync configuration
   */
  liveSync?: Partial<LiveSyncConfig>;

  /**
   * Custom analytics configuration
   */
  analytics?: Partial<AnalyticsConfig>;

  /**
   * Custom log configuration
   */
  log?: Partial<LogConfig>;

  /**
   * Custom AI configuration
   */
  ai?: Partial<AiConfig>;

  /**
   * Custom build configuration
   */
  build?: Partial<BuildConfig>;

  /**
   * Custom compiler configuration
   */
  compiler?: Partial<CompilerConfig>;

  /**
   * Custom system configuration
   */
  system?: Partial<SystemConfig>;

  /**
   * Custom schemas to validate the dictionaries content.
   *
   * Example:
   * ```ts
   * {
   *  schemas: {
   *   'my-schema': z.object({
   *     title: z.string(),
   *     description: z.string(),
   *   }),
   *  }
   * }
   * ```
   */
  schemas?: Record<string, ConfigSchema>;

  /**
   * Intlayer Database: which `schemas` become tables, and their options.
   *
   * Server and CLI only: never part of the generated client configuration.
   *
   * Example:
   * ```ts
   * {
   *  database: {
   *   tables: {
   *     item: { indexes: [['price']], autoFill: true, publicRead: true },
   *   },
   *  },
   * }
   * ```
   */
  database?: DatabaseConfig;

  /**
   * Feature flags of the project, by key. Read with `getFlag` (`intlayer/flags`)
   * or `useFlag` (`react-intlayer/flags`, …). The current value lives in
   * `.intlayer/flag/flags.json`, editable by hand or from the CMS.
   *
   * Example:
   * ```ts
   * {
   *  flags: {
   *   'new-checkout': { type: 'boolean', default: true },
   *   'pricing-layout': { type: 'string', values: ['grid', 'list'] },
   *  },
   * }
   * ```
   */
  flags?: FlagsConfig;

  /**
   * Experiments on the feature flags, by key: the rules deciding which visitor
   * gets which value, and the dictionaries and tables that follow the flag.
   *
   * Example:
   * ```ts
   * {
   *  experiments: {
   *   'cta-copy': {
   *    flag: 'cta-copy',
   *    dictionaries: ['cta'],
   *    rules: [
   *     {
   *      kind: 'experiment',
   *      arms: [{ value: 'default' }, { value: 'urgent' }],
   *     },
   *    ],
   *   },
   *  },
   * }
   * ```
   */
  experiments?: ExperimentsConfig;

  /**
   * Custom plugins configuration
   */
  plugins?: (Plugin | Promise<Plugin>)[];
};

export type DictionaryConfig = {
  /**
   * Indicate how the dictionary should be filled using AI.
   *
   * Default: `true`
   *
   * - If `true`, will consider the `compiler.output` field.
   * - If `false`, will skip the fill process.
   *
   * - `./` paths are resolved relative to the component directory.
   * - `/` paths are resolved relative to the project root (`baseDir`).
   *
   * - If includes `{{locale}}` variable in the path, will trigger the generation of separate dictionaries per locale.
   *
   * Example:
   * ```ts
   * {
   *   // Create Multilingual .content.ts files close to the component
   *   fill: ({ fileName, extension }) => `./${fileName}${extension}`,
   *
   *   // fill: './{{fileName}}{{extension}}', // Equivalent using template string
   * }
   * ```
   *
   * ```ts
   * {
   *   // Create centralize per-locale JSON at the root of the project
   *   fill: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
   *
   *   // fill: '/locales/{{locale}}/{{key}}.content.json', // Equivalent using template string
   * }
   * ```
   *
   * ```ts
   * {
   *   // Create custom output based on the locale
   *   fill: {
   *     en: ({ key }) => `/locales/en/${key}.content.json`,
   *     fr: '/locales/fr/{{key}}.content.json',
   *     es: false,
   *     de: true,
   *   },
   * }
   * ```
   *
   *
   * Variable list:
   *   - `fileName`: The name of the file.
   *   - `key`: The key of the content.
   *   - `locale`: The locale of the content.
   *   - `extension`: The extension of the file.
   *   - `componentFileName`: The name of the component file.
   *   - `componentExtension`: The extension of the component file.
   *   - `format`: The format of the dictionary.
   *   - `componentFormat`: The format of the component dictionary.
   *   - `componentDirPath`: The directory path of the component.
   */
  fill?: Fill;
  /**
   * The description of the dictionary. Helps to understand the purpose of the dictionary in the editor, and the CMS.
   * The description is also used as context for translations generation.
   *
   * Example:
   * ```ts
   * {
   *   "key": "about-page-meta",
   *   "description":[
   *     "This dictionary is manage the metadata of the About Page",
   *     "Consider good practices for SEO:",
   *     "- The title should be between 50 and 60 characters",
   *     "- The description should be between 150 and 160 characters",
   *   ].join('\n'),
   *   "content": { ... }
   * }
   * ```
   */
  description?: string;
  /**
   * Transform the dictionary in a per-locale dictionary.
   * Each field declared in a per-locale dictionary will be transformed in a translation node.
   * If missing, the dictionary will be treated as a multilingual dictionary.
   * If declared, do not use translation nodes in the content.
   *
   * Example:
   * ```json
   * {
   *   "key": "about-page",
   *   "locale": "en",
   *   "content": {
   *     "multilingualContent": "English content"
   *   }
   * }
   * ```
   */
  locale?: LocalesValues;
  /**
   * Indicators if the content of the dictionary should be automatically transformed.
   * If true, the content will be transformed to the corresponding node type.
   * - Markdown: `### Title` -> `md('### Title')`
   * - HTML: `<div>Title</div>` -> `html('<div>Title</div>')`
   * - Insertion: `Hello {{name}}` -> `insert('Hello {{name}}')`
   *
   * If an object is provided, you can specify which transformations should be enabled.
   *
   * Default: false
   */
  contentAutoTransformation?: ContentAutoTransformation;
  /**
   * Indicates the priority of the dictionary.
   * In the case of conflicts, the dictionary with the highest priority will override the other dictionaries.
   */
  priority?: number;
  /**
   * Indicates the mode of import to use for the dictionaries.
   *
   * Available modes:
   * - "static": The dictionaries are imported statically.
   *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionary`.
   * - "dynamic": The dictionaries are imported dynamically in a synchronous component using the suspense API.
   *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionaryDynamic`.
   * - "fetch": The dictionaries are imported dynamically using the live sync API.
   *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionaryDynamic`.
   *   Fetch mode will use the live sync API to fetch the dictionaries. If the API call fails, the dictionaries will be imported dynamically as "dynamic" mode.
   *
   * Default: "static"
   *
   * By default, when a dictionary is loaded, it imports content for all locales as it's imported statically.
   *
   * Note:
   * - Dynamic imports rely on Suspense and may slightly impact rendering performance.
   * - If disabled all locales will be loaded at once, even if they are not used.
   * - This option relies on the `@intlayer/babel` and `@intlayer/swc` plugins.
   * - Ensure all keys are declared statically in the `useIntlayer` calls. e.g. `useIntlayer('navbar')`.
   * - This option will be ignored if `optimize` is disabled.
   * - This option will not impact the `getIntlayer`, `getDictionary`, `useDictionary`, `useDictionaryAsync` and `useDictionaryDynamic` functions. You can still use them to refine you code on manual optimization.
   * - The "fetch" allows to sync the dictionaries to the live sync server.
   * - Require static key to work. Example of invalid code: `const navbarKey = "my-key"; useIntlayer(navbarKey)`.
   */
  importMode?: 'static' | 'dynamic' | 'fetch';
  /**
   * The title of the dictionary. Helps to identify the dictionary in the editor, and the CMS.
   *
   * Example:
   * ```json
   * {
   *   "key": "about-page-meta",
   *   "title": "About Page",
   *   "content": { ... }
   * }
   * ```
   */
  title?: string;
  /**
   * Helps to categorize the dictionaries. The tags can provide more context and instructions for the dictionary.
   *
   * Example:
   * ```json
   * {
   *   "key": "about-page-meta",
   *   "tags": ["metadata","about-page"]
   * }
   * ```
   */
  tags?: string[];
  /**
   * Indicates the location of the dictionary and controls how it synchronizes with the CMS.
   *
   * - 'hybrid': The dictionary is managed locally and remotely. Once pushed on the CMS, it will be synchronized from the local one. The local dictionary will be pulled from the CMS.
   * - 'remote': The dictionary is managed remotely only. Once pushed on the CMS, it will be detached from the local one. At content load time, the remote dictionary will be pulled from the CMS. A '.content' file with remote location will be ignored.
   * - 'local': The dictionary is managed locally. It will not be pushed to the remote CMS.
   * - 'plugin' (or any custom string): The dictionary is managed by a plugin, or a custom source. When you will try to push it, the system will ask an action to the user.
   */
  location?: DictionaryLocation;

  /**
   * The default message format for all dictionaries in the project.
   *
   * Controls how dictionary content strings are interpreted at runtime.
   *
   * - 'intlayer': Native intlayer format (default).
   * - 'icu': ICU message format (used by next-intl, react-intl, etc.).
   * - 'i18next': i18next interpolation format (used by i18next, react-i18next, next-i18next).
   * - 'vue-i18n': Vue I18n format (used by vue-i18n).
   * - 'po': GNU Gettext PO format.
   *
   * Default: 'intlayer'
   */
  format?: DictionaryFormat;
};

/**
 * Combined configuration for internationalization, middleware, and content
 */
export type IntlayerConfig = {
  /**
   * Internationalization configuration
   */
  internationalization: InternationalizationConfig;

  /**
   * Default dictionary configuration
   */
  dictionary?: Partial<DictionaryConfig>;

  /**
   * Routing configuration
   */
  routing: RoutingConfig;

  /**
   * Content configuration
   */
  content: ContentConfig;

  /**
   * System configuration
   */
  system: SystemConfig;

  /**
   * Credentials connecting the project to the Intlayer platform
   */
  auth: AuthConfig;

  /**
   * Visual editor configuration
   */
  editor: EditorConfig;

  /**
   * Intlayer CMS configuration
   */
  cms: CmsConfig;

  /**
   * Live Sync configuration
   */
  liveSync: LiveSyncConfig;

  /**
   * Intlayer analytics configuration
   */
  analytics?: AnalyticsConfig;

  /**
   * Logger configuration
   */
  log: LogConfig;

  /**
   * AI configuration
   */
  ai?: Partial<AiConfig>;

  /**
   * Build configuration
   */
  build: BuildConfig;

  /**
   * Compiler configuration
   */
  compiler: CompilerConfig;

  /**
   * Custom schemas to validate the dictionaries content.
   */
  schemas?: Record<string, ConfigSchema>;

  /**
   * Intlayer Database tables and their options. Server and CLI only.
   */
  database?: DatabaseConfig;

  /**
   * Feature flags of the project, by key.
   */
  flags?: FlagsConfig;

  /**
   * Experiments on the feature flags, by key.
   */
  experiments?: ExperimentsConfig;

  /**
   * Plugins configuration
   */
  plugins?: Plugin[];
};

/**
 * Configuration for content handling
 */
export type ContentConfig = {
  /**
   * File extensions of content to look for
   *
   * Default: ['.content.ts', '.content.js', '.content.cjs', '.content.mjs', '.content.json', '.content.tsx', '.content.jsx']
   *
   * List of file extensions to scan for content.
   */
  fileExtensions: string[];

  /**
   * Directory where the content is stored, relative to the base directory
   *
   * Default: ['.']
   *
   * Derived content directory based on the base configuration.
   *
   * Note: This is used to watch for content files.
   */
  contentDir: string[];

  /**
   * Directory where the code is stored, relative to the base directory
   *
   * Default: ['.']
   *
   * Derived code directory based on the base configuration.
   *
   * Note: This is used to watch for code files to transform.
   */
  codeDir: string[];

  /**
   * Glob patterns excluded from content processing
   *
   * Default: ['**\/node_modules/**', '**\/dist/**', '**\/.intlayer/**', '**\/*.test.*', '**\/*.spec.*', ...]
   *
   * Applied to content declaration lookup and to the code files the VS Code
   * extension suggests extracting content from.
   */
  excludedPath: string[];

  /**
   * Indicates if Intlayer should watch for changes in the content declaration files in the app to rebuild the related dictionaries.
   *
   * Default: process.env.NODE_ENV === 'development'
   */
  watch: boolean;

  /**
   * Command to format the content. When intlayer write your .content files locally, this command will be used to format the content.
   *
   * Example:
   *
   * ```bash
   * npx oxfmt {{file}}
   * ```
   *
   * ```bash
   * vp fmt {{file}}
   * ```
   *
   * ```bash
   * npx prettier --write {{file}}
   * ```
   *
   * ```bash
   * bunx biome format {{file}}
   * ```
   *
   * ```bash
   * bun fmt {{file}}
   * ```
   *
   * ```bash
   * npx eslint --fix {{file}}
   * ```
   *
   * Intlayer will replace the {{file}} with the path of the file to format.
   *
   * If not set, Intlayer runs the first formatter declared in the project
   * `package.json` (or the workspace root one) and installed locally: oxfmt,
   * Prettier, Biome, Vite+ (`vp fmt`), then ESLint. Formatting is skipped
   * when none is installed.
   *
   * Default: undefined
   */
  formatCommand: string | undefined;
};

export type SystemConfig = {
  /**
   * Absolute path of the project's base directory
   *
   * Default: process.cwd()
   *
   * The root directory of the project, typically used for resolving other paths.
   */
  baseDir: string;

  /**
   * Directory for module augmentation, relative to the base directory
   *
   * Default: .intlayer/types
   *
   * Defines the derived path for module augmentation.
   */
  moduleAugmentationDir: string;

  /**
   * Directory where unmerged dictionaries are stored, relative to the result directory
   *
   * Default: .intlayer/unmerged_dictionary
   *
   * Specifies the derived path for unmerged dictionaries relative to the result directory.
   */
  unmergedDictionariesDir: string;

  /**
   * Directory where remote dictionaries are stored, relative to the result directory
   *
   * Default: .intlayer/remote_dictionary
   *
   * Specifies the derived path for remote dictionaries relative to the result directory.
   */
  remoteDictionariesDir: string;

  /**
   * Directory where final dictionaries are stored, relative to the result directory
   *
   * Default: .intlayer/dictionary
   *
   * Specifies the derived path for dictionaries relative to the result directory.
   */
  dictionariesDir: string;

  /**
   * Directory where dynamic dictionaries are stored, relative to the result directory
   *
   * Default: .intlayer/dynamic_dictionary
   *
   * Specifies the derived path for dynamic dictionaries relative to the result directory.
   */
  dynamicDictionariesDir: string;

  /**
   * Directory where fetch dictionaries are stored, relative to the result directory
   *
   * Default: .intlayer/fetch_dictionary
   *
   * Specifies the derived path for fetch dictionaries relative to the result directory.
   */
  fetchDictionariesDir: string;

  /**
   * Directory where dictionary types are stored, relative to the result directory
   *
   * Default: .intlayer/types
   *
   * Specifies the derived path for dictionary types relative to the result directory.
   */
  typesDir: string;

  /**
   * Directory where the main files are stored, relative to the result directory
   *
   * Default: .intlayer/main
   *
   * Specifies the derived path for the main files relative to the result directory.
   */
  mainDir: string;

  /**
   * Directory where the configuration files are stored, relative to the result directory
   *
   * Default: .intlayer/config
   *
   * Specifies the derived path for the configuration files relative to the result directory.
   */
  configDir: string;

  /**
   * Directory where the cache files are stored, relative to the result directory
   *
   * Default: .intlayer/cache
   *
   * Specifies the derived path for the cache files relative to the result directory.
   */
  cacheDir: string;

  /**
   * Directory where the temp files are stored, relative to the result directory
   *
   * Default: .intlayer/tmp
   *
   * Specifies the derived path for the tmp files relative to the result directory.
   */
  tempDir: string;

  /**
   * Directory where the current feature flag values are stored, relative to
   * the base directory. Kept by a clean build: its `flags.json` is editable.
   *
   * Default: .intlayer/flag
   */
  flagsDir: string;
};

export type LogFunctions = {
  error?: typeof console.error;
  log?: typeof console.log;
  info?: typeof console.info;
  warn?: typeof console.warn;
};

export type LogConfig = {
  /**
   * Indicates if the logger is enabled
   *
   * Default: true
   *
   * If 'default', the logger is enabled and can be used.
   * If 'verbose', the logger will be enabled and can be used, but will log more information.
   * If 'disabled', the logger is disabled and cannot be used.
   */
  mode: 'default' | 'verbose' | 'disabled';

  /**
   * Prefix of the logger
   *
   * Default: '[intlayer]'
   *
   * The prefix of the logger.
   */
  prefix: string;

  /**
   * Functions to log
   */
  error?: typeof console.error;
  log?: typeof console.log;
  info?: typeof console.info;
  warn?: typeof console.warn;
  debug?: typeof console.debug;
};
