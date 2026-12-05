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
  preset: '../@intlayer/design-system/intlayer.preset.ts',

  internationalization: {
    locales,
    requiredLocales: locales,
  },
  content: {
    contentDir: ['./client/src', '@intlayer/design-system'],
    codeDir: ['./client/src', '@intlayer/design-system'],
  },
  // The published client keeps its dictionaries as they were before the preset
  editor: {
    enabled: false,
  },
  dictionary: {
    importMode: 'static',
  },
  build: {
    minify: false,
    purge: false,
  },
};

export default config;
