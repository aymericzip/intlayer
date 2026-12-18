import { type Dictionary, t } from 'intlayer';

/** Labels telling which Next.js component renders each feature flags card. */
const featureFlagsComponentsContent = {
  key: 'feature-flags-components',

  content: {
    serverComponent: t({
      en: 'Server Component · getFlag',
      fr: 'Server Component · getFlag',
      es: 'Server Component · getFlag',
    }),
    clientComponent: t({
      en: 'Client Component · useFlag',
      fr: 'Client Component · useFlag',
      es: 'Client Component · useFlag',
    }),
  },
} satisfies Dictionary;

export default featureFlagsComponentsContent;
