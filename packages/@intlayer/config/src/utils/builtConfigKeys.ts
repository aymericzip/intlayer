import type { AiConfig, IntlayerConfig } from '@intlayer/types/config';

/**
 * Canonical list of configuration sections exposed as named exports by
 * `@intlayer/config/built`.
 *
 * At build time, bundler integrations (Vite, webpack, …) alias
 * `@intlayer/config/built` to the generated `.intlayer/config/configuration.mjs`
 * file (see {@link getAlias} and `generateConfigurationContent`). For that alias
 * to be transparent, the generated file MUST expose exactly the same named
 * exports as `built.ts`; otherwise a consumer importing one of them (e.g.
 * `import { analytics } from '@intlayer/config/built'`) triggers a
 * `MISSING_EXPORT` bundler error.
 *
 * Deriving both `built.ts` and the generator from this single array guarantees
 * they can never drift: adding a section here is the only change required to
 * expose it in every build target.
 *
 * Each section is its own export so that a bundle only keeps the sections it
 * imports.
 */
export const BUILT_CONFIG_KEYS = [
  'internationalization',
  'dictionary',
  'routing',
  'system',
  'auth',
  'editor',
  'studio',
  'liveContent',
  'analytics',
  'log',
  'ai',
  'build',
  'compiler',
  'schemas',
  'plugins',
] as const satisfies readonly (keyof IntlayerConfig)[];

/**
 * Union of the configuration section names exposed by `@intlayer/config/built`.
 */
export type BuiltConfigKey = (typeof BUILT_CONFIG_KEYS)[number];

/**
 * Sections of `@intlayer/config/built`, without the secrets: `auth.clientSecret`
 * and `ai.apiKey` are absent from the type, so reading them from the built
 * configuration fails type checking.
 */
export type BuiltConfiguration = Omit<
  Pick<IntlayerConfig, BuiltConfigKey>,
  'auth' | 'ai' | 'analytics'
> & {
  auth: Omit<IntlayerConfig['auth'], 'clientSecret'>;
  /** Without `glossary`, which only the translations read. */
  ai?: Omit<Partial<AiConfig>, 'apiKey' | 'glossary'>;
  /** Without `auth`, which only the backend reads. */
  analytics: Omit<IntlayerConfig['analytics'], 'auth'>;
};

/**
 * Returns the sections exposed by `@intlayer/config/built`, without the
 * secrets.
 *
 * The aliased file is what a bundle inlines, and every framework integration
 * installs the same alias for the client and the server build. A dev server
 * serves that file whole, whatever the page imports, and a CommonJS bundle
 * keeps every export. A secret written there would therefore reach the
 * browser: `auth.clientSecret` grants project-wide API access and `ai.apiKey`
 * bills the AI provider. Server code reads the client secret from
 * `@intlayer/config/secrets` instead.
 *
 * `built.ts` applies it too, so the configuration reads the same whether the
 * alias is installed or not.
 *
 * @param configuration - The fully resolved Intlayer configuration.
 * @returns A JSON-safe copy of the built sections, secrets removed.
 */
export const toBuiltConfiguration = (
  configuration: IntlayerConfig
): BuiltConfiguration => {
  const { clientSecret: _clientSecret, ...auth } = configuration.auth ?? {};
  const {
    apiKey: _apiKey,
    glossary: _glossary,
    ...ai
  } = configuration.ai ?? {};
  const {
    auth: _analyticsAuth,
    domains: _domains,
    ...analytics
  } = configuration.analytics ?? {};

  const sections = Object.fromEntries(
    BUILT_CONFIG_KEYS.map((key) => [key, configuration[key]])
  );

  return JSON.parse(
    JSON.stringify({
      ...sections,
      auth,
      analytics: configuration.analytics ? analytics : undefined,
      ai: configuration.ai ? ai : undefined,
    })
  ) as BuiltConfiguration;
};
