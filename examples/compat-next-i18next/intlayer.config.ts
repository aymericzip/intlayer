import { type IntlayerConfig, Locales } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: 'i18next',
      content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
