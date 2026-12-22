import { type IntlayerConfig, Locales } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.ENGLISH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.FRENCH, Locales.ENGLISH],
  },
  routing: {
    mode: 'prefix-no-default',
    rewrite: {
      '/about': {
        en: '/about',
        fr: '/a-propos',
        es: '/acerca-de',
      },
      '/product/[id]': {
        en: '/product/[id]',
        fr: '/produit/[id]',
        es: '/producto/[id]',
      },
    },
  },
  auth: {
    applicationURL: 'http://localhost:5173',
    // Same access key as examples/vite-react-app: same CMS project and flags
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: false,
  },
  studio: {
    url: 'http://localhost:3000',
    backendURL: 'http://localhost:3100',
  },
  liveContent: {
    // `intlayer live` streams the CMS changes (dictionaries, feature flags)
    enabled: true,
  },
  // Feature flags (same as examples/vite-react-app): read with `useFlag` from
  // `<framework>-intlayer/flags`, switched in the CMS while `intlayer live` runs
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
  dictionary: {
    importMode: 'dynamic',
  },
  build: {
    optimize: undefined, // Keep default, optimize in prod only
    minify: true,
    purge: true,
  },
  ai: {
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
    applicationContext: [''].join('\n'),
  },
  compiler: {
    enabled: true,
    saveComponents: false,
  },
  log: {
    mode: 'verbose',
  },
};

export default config;
