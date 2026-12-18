import { type IntlayerConfig, Locales } from 'intlayer';

export const locales = [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH];

const config: IntlayerConfig = {
  internationalization: {
    locales,
    defaultLocale: Locales.ENGLISH,
    strictMode: 'strict',
  },
  content: {
    // contentDir: ['./', '../../apps'],
  },
  editor: {
    enabled: true,
    applicationURL: 'http://localhost:3000',
    cmsURL: 'http://localhost:3000',
    backendURL: 'http://localhost:3100',
    // Same access key as examples/vite-react-app: same CMS project and flags
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    // `intlayer live` streams the CMS changes (dictionaries, feature flags)
    liveSync: true,
  },
  // Feature flags: `getFlag` in Server Components, `useFlag` in Client
  // Components (`next-intlayer/flags`). Edited in the CMS or in
  // `.intlayer/flag/flags.json` while `intlayer live` runs.
  flags: {
    'show-benchmark': {
      type: 'boolean',
      default: false,
      description: 'Shows the content nodes benchmark table',
    },
    'card-theme': {
      type: 'string',
      values: ['indigo', 'emerald', 'amber'],
      default: 'indigo',
      description: 'Accent color of the feature flags card',
    },
  },
  ai: {
    apiKey: process?.env.OPENAI_API_KEY,
  },
  dictionary: {
    importMode: 'dynamic',
  },
  routing: {
    rewrite: {
      '/about': {
        [Locales.ENGLISH]: '/about',
        [Locales.FRENCH]: '/a-propos',
        [Locales.SPANISH]: '/acerca-de',
      },
    },
  },
  compiler: {
    enabled: true,

    output: ({ fileName, extension }) => `./${fileName}${extension}`,
    saveComponents: true,
  },

  log: {
    mode: 'verbose',
  },
};

export default config;
