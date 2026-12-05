import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  // A path, not the package: the backend does not depend on the design system,
  // and its Docker image only copies this file
  preset: '../../packages/@intlayer/design-system/intlayer.preset.ts',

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
