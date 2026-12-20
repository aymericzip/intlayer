import { type IntlayerConfig, Locales } from 'intlayer';

export const locales = [Locales.ENGLISH, Locales.SPANISH];

export const defaultLocale = Locales.ENGLISH;

const config: IntlayerConfig = {
  internationalization: {
    locales,
    defaultLocale,
  },
  ai: {
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
  },

  content: [
    // loadJSON({
    //   source: ({ key }) => `./src/**/${key}.i18n.json`,
    //   locale: Locales.ENGLISH,
    //   format: 'intlayer',
    //   priority: 1,
    // }),
    // syncJSON({
    //   format: 'i18next',
    //   source: ({ locale }) => `./messages_i18next/${locale}.json`,
    //   location: 'messages_i18next',
    // }),
    // syncJSON({
    //   source: ({ locale }) => `./messages_intlayer/${locale}.json`,
    //   location: 'messages_intlayer',
    // }),
    {
      format: 'next-intl',
      content: ({ locale }) => `./messages_ICU/${locale}.json`,
      name: 'messages_ICU',
    },
  ],
};

export default config;
