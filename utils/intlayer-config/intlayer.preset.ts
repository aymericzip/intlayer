// From `intlayer`, which the config loader resolves itself: package imports
// of a preset are resolved from the inheriting project, which may lack
// `@intlayer/types` (e.g. the chrome extension).
import { type IntlayerConfig, type Locale, Locales } from 'intlayer';

const locales: Locale[] = [
  Locales.ENGLISH,
  Locales.RUSSIAN,
  Locales.JAPANESE,
  Locales.FRENCH,
  Locales.KOREAN,
  Locales.CHINESE,
  Locales.SPANISH,
  Locales.GERMAN,
  Locales.ARABIC,
  Locales.ITALIAN,
  Locales.ENGLISH_UNITED_KINGDOM,
  Locales.PORTUGUESE,
  Locales.HINDI,
  Locales.TURKISH,
  Locales.POLISH,
  Locales.INDONESIAN,
  Locales.VIETNAMESE,
  Locales.UKRAINIAN,
  Locales.HEBREW_ISRAEL,
];

const backendURL = process.env.VITE_BACKEND_URL;

/**
 * Configuration shared by the apps built on the design system, inherited with
 * `preset: '@utils/intlayer-config'`.
 *
 * Relative paths are resolved from the inheriting project's directory: they
 * assume an app of `apps/*`.
 */
const preset: IntlayerConfig = {
  internationalization: {
    locales,
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH],
    strictMode: 'strict',
  },
  routing: {
    mode: 'prefix-no-default',
  },
  auth: {
    backendURL,
  },
  editor: {
    enabled: process.env.NODE_ENV === 'development',
  },
  studio: {
    dictionaryPriorityStrategy: 'local_first',
    url: process.env.VITE_STUDIO_URL,
  },
  liveContent: {
    enabled: false,
  },
  // Tokens of `/api/auth/token`, given to `identify()` by `AnalyticsIdentity`
  ...(backendURL && {
    analytics: {
      auth: {
        jwt: {
          jwksURL: `${backendURL}/api/auth/jwks`,
          issuer: backendURL,
          audience: 'intlayer-analytics',
        },
      },
    },
  }),
  dictionary: {
    // 'dynamic' so a page ships only the locale it renders — 18 locales are far
    // too many to inline. The two costs this used to carry are handled in
    // `vite-intlayer` rather than by falling back to 'static': the chunk plugin
    // groups the per-dictionary chunks per code-split boundary (one request
    // instead of one per dictionary), and the preload plugin makes each entry
    // point await its locale as it evaluates, so content arrives with the route
    // chunk instead of suspending once that chunk renders.
    importMode: 'dynamic',
  },
  build: {
    minify: true,
    purge: true,
    formatCommand: 'bun fmt "{{file}}"',
  },
  log: {
    mode: 'verbose',
  },
  content: [
    // The design system's dictionaries, and its code for purge to see the
    // fields it reads (hooks and providers too, not only components)
    {
      content: '/src/**/*.content.*',
    },
    {
      content: '@intlayer/design-system/**/*.content.*',
    },
    {
      code: '@intlayer/design-system/dist/**',
    },
    {
      code: '**/*',
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
  ],
};

export default preset;
