import type { CustomIntlayerConfig } from '@intlayer/types/config';

const config: CustomIntlayerConfig = {
  preset: '@intlayer/design-system/intlayer-config',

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
