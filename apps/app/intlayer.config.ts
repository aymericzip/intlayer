import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  preset: '@utils/intlayer-config',
  auth: {
    // process.env.VITE_SITE_URL,
    applicationURL: 'http://localhost:3000',
  },

  // routing: {
  //   domains: {
  //     'en-GB': 'app.intlayer.org',
  //     fr: 'app.intlayer.org',
  //     es: 'app.intlayer.org',
  //     de: 'app.intlayer.org',
  //     it: 'app.intlayer.org',
  //     ru: 'app.intlayer.org',
  //     ja: 'app.intlayer.org',
  //     ko: 'app.intlayer.org',
  //     pt: 'app.intlayer.org',
  //     hi: 'app.intlayer.org',
  //     tr: 'app.intlayer.org',
  //     pl: 'app.intlayer.org',
  //     id: 'app.intlayer.org',
  //     vi: 'app.intlayer.org',
  //     uk: 'app.intlayer.org',
  //     ar: 'app.intlayer.org',
  //     zh: 'app.intlayer.cn',
  //   },
  // },
  editor: {
    enabled: true,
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
