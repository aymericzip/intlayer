import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  preset: '../design-system/intlayer.preset.ts',

  routing: {
    // The popup has no URL to carry the locale: persist the choice only.
    mode: 'no-prefix',
    storage: 'localStorage',
  },
  content: {
    codeDir: ['./src', '@intlayer/design-system'],
  },
  editor: {
    enabled: false,
  },
  // The packed add-on keeps its dictionaries as they were before the preset
  dictionary: {
    importMode: 'static',
  },
  build: {
    minify: false,
    purge: false,
  },
};

export default config;
