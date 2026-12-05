import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  preset: '@intlayer/design-system/intlayer-config',

  editor: {
    applicationURL: process.env.VITE_SITE_URL,
    // clientId: process.env.INTLAYER_CLIENT_ID,
    // clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  // routing: {
  //   domains: {
  //     'en-GB': 'showcase.intlayer.org',
  //     fr: 'showcase.intlayer.org',
  //     es: 'showcase.intlayer.org',
  //     de: 'showcase.intlayer.org',
  //     it: 'showcase.intlayer.org',
  //     ru: 'showcase.intlayer.org',
  //     ja: 'showcase.intlayer.org',
  //     ko: 'showcase.intlayer.org',
  //     pt: 'showcase.intlayer.org',
  //     hi: 'showcase.intlayer.org',
  //     tr: 'showcase.intlayer.org',
  //     pl: 'showcase.intlayer.org',
  //     id: 'showcase.intlayer.org',
  //     vi: 'showcase.intlayer.org',
  //     uk: 'showcase.intlayer.org',
  //     ar: 'showcase.intlayer.org',
  //     zh: 'showcase.intlayer.cn',
  //   },
  // },
};

export default config;
