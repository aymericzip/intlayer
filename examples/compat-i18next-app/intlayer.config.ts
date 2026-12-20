import { type IntlayerConfig, Locales } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
  },
  build: {
    minify: true,
    purge: true,
  },
  /**
   * `format` carries the convention of i18next:
   * `src/locales/{locale}/{namespace}.json`, one dictionary per namespace.
   */
  content: { format: 'i18next' },
};

export default config;
