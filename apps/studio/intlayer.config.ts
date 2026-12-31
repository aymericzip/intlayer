import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',
  auth: {
    // Public project key: signals are only collected when it is set
    clientId: process.env.INTLAYER_CLIENT_ID,
    applicationURL: process.env.VITE_STUDIO_URL,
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
  editor: {
    enabled: true,
  },
  analytics: {
    // Same visit from intlayer.org to studio.intlayer.org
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
      'This application contains a landing page, documentation, and the CMS within the dashboard.',
      'It is intended for developers, so do not hesitate to use technical terms, and keep anglicisms in English. Example: "codebase" instead of "base de code" or "package" instead of "paquets".',
    ].join('\n'),
  },
};

export default config;
