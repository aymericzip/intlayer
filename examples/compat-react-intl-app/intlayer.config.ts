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
   * Extracts the text left hardcoded in the components (see `Newsletter.tsx`)
   * to the message files below, while the app builds.
   */
  compiler: {
    enabled: true,
  },
  /**
   * `format` carries the convention of react-intl: `src/i18n/{locale}.json`, ICU
   * messages, one dictionary per first segment of the ids (`home.title`).
   */
  content: { code: 'src/**/*.tsx', format: 'react-intl' },
};

export default config;
