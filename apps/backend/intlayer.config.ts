import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',

  internationalization: {
    // Empty requires every locale: each error message is translated in all
    requiredLocales: [],
  },
  // The API declares no content and reads none from the design system
  content: {
    contentDir: ['.'],
    codeDir: ['.'],
  },
  editor: {
    enabled: false,
  },
  log: {
    mode: 'default',
  },
};

export default config;
