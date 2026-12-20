import { type IntlayerConfig, Locales } from 'intlayer';

export const locales = [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH];

const config: IntlayerConfig = {
  internationalization: {
    locales,
    defaultLocale: Locales.ENGLISH,
    strictMode: 'strict',
  },
  auth: {
    applicationURL: 'http://localhost:3000',
    // Same access key as examples/vite-react-app: same CMS project and flags
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'http://localhost:3000',
    backendURL: 'http://localhost:3100',
  },
  liveContent: {
    // `intlayer live` streams the CMS changes (dictionaries, feature flags)
    enabled: true,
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
    'cta-copy': {
      type: 'string',
      values: ['default', 'urgent'],
      default: 'default',
      description: 'Copy of the call to action, tested against an urgent one',
    },
  },

  experiments: {
    // A/B test: half of the visitors see the `urgent` variant of the
    // `feature-flags-cta` dictionary, the same one on every visit. Force an
    // arm with `?intlayer_force=cta-copy:urgent`.
    'cta-copy': {
      flag: 'cta-copy',
      dictionaries: ['feature-flags-cta'],
      rules: [
        {
          kind: 'experiment',
          arms: [{ value: 'default' }, { value: 'urgent' }],
        },
      ],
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
    saveComponents: true,
  },

  log: {
    mode: 'verbose',
  },
  // contentDir: ['./', '../../apps'],
  content: [
    {
      code: '**/*',
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
