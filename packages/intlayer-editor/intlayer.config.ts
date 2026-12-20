import { type IntlayerConfig, Locales } from 'intlayer';

// The editor ships a subset of the apps' locales, each one fully translated
const locales = [
  Locales.ENGLISH,
  Locales.ENGLISH_UNITED_KINGDOM,
  Locales.FRENCH,
  Locales.SPANISH,
  Locales.GERMAN,
  Locales.JAPANESE,
  Locales.KOREAN,
  Locales.CHINESE,
  Locales.ITALIAN,
  Locales.PORTUGUESE,
  Locales.HINDI,
  Locales.ARABIC,
  Locales.RUSSIAN,
];

const config: IntlayerConfig = {
  preset: '@utils/intlayer-config',

  internationalization: {
    locales,
    requiredLocales: locales,
  },
  // The published client keeps its dictionaries as they were before the preset
  editor: {
    enabled: false,
  },
  dictionary: {
    importMode: 'static',
  },
  system: {
    codeDir: ['./client/src', '@intlayer/design-system'],
  },
  build: {
    minify: false,
    purge: false,
  },
  content: [
    {
      content: '/client/src/**/*.content.*',
    },
    {
      content: '@intlayer/design-system/**/*.content.*',
    },
  ],
};

export default config;
