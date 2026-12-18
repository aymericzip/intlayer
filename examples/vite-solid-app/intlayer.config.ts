import { type IntlayerConfig, Locales } from 'intlayer';
import { solidRouterRewrite } from 'intlayer/routing';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
  routing: {
    mode: 'prefix-no-default',
    rewrite: solidRouterRewrite({
      '/:locale/tests': {
        fr: '/:locale/essais',
        es: '/:locale/pruebas',
      },
    }),
  },
  dictionary: {
    importMode: 'dynamic',
  },
  build: {
    optimize: undefined, // Keep default, optimize in prod only
    minify: true,
    purge: true,
  },
  editor: {
    enabled: false,
    applicationURL: 'http://localhost:5173',
    editorURL: 'http://localhost:8000',
    cmsURL: 'http://localhost:3000',
    backendURL: 'http://localhost:3100',
    // Same access key as examples/vite-react-app: same CMS project and flags
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    // `intlayer live` streams the CMS changes (dictionaries, feature flags)
    liveSync: true,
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
  },
};

export default config;
