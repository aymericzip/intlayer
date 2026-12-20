import { type IntlayerConfig, Locales } from 'intlayer';
import { nextjsRewrite } from 'intlayer/routing';

export const locales = [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH];

const config: IntlayerConfig = {
  internationalization: {
    locales,
    defaultLocale: Locales.ENGLISH,
    strictMode: 'strict',
  },
  routing: {
    mode: 'prefix-all',
    rewrite: nextjsRewrite({
      '/[locale]/tests': {
        fr: '/[locale]/essais',
        es: '/[locale]/pruebas',
      },
    }),
  },
  dictionary: {
    contentAutoTransformation: true,
  },
  auth: {
    applicationURL: 'http://localhost:3000',
  },
  liveContent: {
    enabled: false,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
  },
};

export default config;
