import type { IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  preset: '@utils/intlayer-config',

  auth: {
    // Public project key: signals are only collected when it is set
    clientId: process.env.INTLAYER_CLIENT_ID,
    // clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    applicationURL: process.env.VITE_SHOWCASE_URL,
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
  editor: {},
  analytics: {
    // Same visit from intlayer.org to its subdomains
    crossDomain: true,
    deviceSignature: true,
  },
};

export default config;
