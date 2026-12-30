import { type IntlayerConfig, Locales } from 'intlayer';

/** @type {import('intlayer').IntlayerConfig} */

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    strictMode: 'loose',
  },
  build: {
    // The content watcher would keep a single test run alive
    watch: !process.argv.includes('--watch=false'),
  },
  auth: {
    applicationURL: 'http://localhost:4200',
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    backendURL: 'http://localhost:3100',
  },
  editor: {
    enabled: true,
    url: 'http://localhost:8000',
  },
  studio: {
    url: 'http://localhost:3000',
  },
};

export default config;
