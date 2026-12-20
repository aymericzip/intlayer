import type { CustomIntlayerConfig } from '@intlayer/types/config';

/**
 * The apps' preset, minus what they add on top of the design system: as a
 * library, it ships its dictionaries and code untouched for the apps to
 * optimize.
 */
const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',

  routing: {
    enableProxy: false,
  },
  content: [
    {
      content: '/src/**/*.content.*',
    },
  ],
  editor: {
    enabled: false,
  },
  dictionary: {
    importMode: 'static',
  },
  system: {
    codeDir: ['.'],
  },
  build: {
    optimize: false,
    minify: false,
    purge: false,
  },
};

export default config;
