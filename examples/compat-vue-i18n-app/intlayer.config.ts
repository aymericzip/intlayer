/**
 * Intlayer configuration file documentation
 * @see https://intlayer.org/doc/concept/configuration
 */
import { type IntlayerConfig, Locales } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.GERMAN,
      Locales.ITALIAN,
      Locales.PORTUGUESE,
      Locales.CHINESE,
      Locales.JAPANESE,
      Locales.KOREAN,
      Locales.RUSSIAN,
    ],
    /**
     * Default locale used as a fallback if the requested locale is not found.
     */
    defaultLocale: Locales.ENGLISH,
  },

  routing: {
    /**
     * Locale routing strategy.
     * - "prefix-no-default":  Prefix all except the default locale (e.g., /dashboard, /fr/dashboard).
     * - "prefix-all":         Prefix all locales (e.g., /en/dashboard, /fr/dashboard).
     * - "no-prefix":          No locale in the URL.
     * - "search-params":      Use search params to define the locale (e.g., /dashboard/?locale=en, /dashboard/?locale=fr)
     * Default: "prefix-no-default"
     */
    mode: 'prefix-no-default',
  },

  auth: {
    /**
     * URL of your application for origin validation.
     */
    applicationURL: 'http://localhost:3000',
  },

  editor: {
    /**
     * Whether the visual editor is enabled.
     */
    enabled: false,
  },

  ai: {
    /**
     * AI provider to use.
     * Options: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai'
     */
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
    /**
     * Additional context for the translations
     *
     * Can be use in addition of the dictionary `description` field
     */
    applicationContext: [''].join('\n'),
  },

  compiler: {
    enabled: true,

    /**
     * Indicates if the components should be saved after being transformed.
     *
     * - If `true`, the compiler will rewrite the component file in the disk. So the transformation will be permanent, and the compiler will skip the transformation for the next process. That way, the compiler can transform the app, and then it can be removed.
     *
     * - If `false`, the compiler will inject the `useIntlayer()` function call into the code in the build output only, and keep the base codebase intact. The transformation will be done only in memory.
     */
    saveComponents: false,
  },

  dictionary: {
    /**
    * Controls how dictionaries are imported.
    * - "static":   Statically imported at build time.
    * - "dynamic":  Dynamically imported using Suspense.
    * - "fetch":    Fetched dynamically via the live sync API.

    */
    importMode: 'static',

    format: 'vue-i18n',
  },

  build: {
    /**
     * (Experimental feature)
     *
     * Minify the dictionaries to reduce the bundle size.
     */
    minify: true,

    /**
     * (Experimental feature)
     *
     * Purge the unused keys in a dictionaries
     */
    purge: true,

    /**
     * Indicates if the build should check TypeScript types
     */
    checkTypes: false,
  },

  content: [
    {
      // Components too: the compiler extracts their texts to these files
      code: 'src/**/*.vue',
      format: 'vue-i18n',
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
