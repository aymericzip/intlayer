import type { CustomIntlayerConfig } from '@intlayer/types/config';
import * as Locales from '@intlayer/types/locales';

/** Configuration used by the unit tests of this package only. */
const config: CustomIntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  log: {
    mode: 'disabled',
  },
  content: [
    {
      content: '/src/**/*.content.*',
    },
  ],
};

export default config;
