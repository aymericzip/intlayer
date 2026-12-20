import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',

  internationalization: {
    // Empty requires every locale: each error message is translated in all
    requiredLocales: [],
  },
  editor: {
    enabled: false,
  },
  log: {
    mode: 'default',
  },
  // The API declares no content and reads none from the design system
  content: [
    {
      content: '**/*.content.*',
    },
  ],
  system: {
    codeDir: ['.'],
  },
};

export default config;
