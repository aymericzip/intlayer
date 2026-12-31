import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',

  auth: {
    // Public project key: signals are only collected when it is set
    clientId: process.env.INTLAYER_CLIENT_ID,
    applicationURL: process.env.VITE_MARKETPLACE_URL,
  },

  // routing: {
  //   domains: {
  //     'en-GB': 'studio.intlayer.org',
  //     fr: 'studio.intlayer.org',
  //     es: 'studio.intlayer.org',
  //     de: 'studio.intlayer.org',
  //     it: 'studio.intlayer.org',
  //     ru: 'studio.intlayer.org',
  //     ja: 'studio.intlayer.org',
  //     ko: 'studio.intlayer.org',
  //     pt: 'studio.intlayer.org',
  //     hi: 'studio.intlayer.org',
  //     tr: 'studio.intlayer.org',
  //     pl: 'studio.intlayer.org',
  //     id: 'studio.intlayer.org',
  //     vi: 'studio.intlayer.org',
  //     uk: 'studio.intlayer.org',
  //     ar: 'studio.intlayer.org',
  //     zh: 'studio.intlayer.cn',
  //   },
  // },
  analytics: {
    // Same visit from intlayer.org to its subdomains
    crossDomain: true,
    deviceSignature: true,
  },
  compiler: {
    saveComponents: true,
  },
  ai: {
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
    applicationContext: [
      'Intlayer is a developer-friendly internationalization (i18n) solution combined with a multilingual CMS.',
      'This application is the Reviewer Marketplace for Intlayer, connecting users with professional translators and reviewers.',
    ].join('\n'),
  },
};

export default config;
