import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const featureFlagsStoryContent = {
  key: 'feature-flags-story',
  title: 'Product story: feature-flags',
  description: 'Copy of the scroll-driven landing page proposal, step by step.',
  content: {
    title: draft({
      en: 'Declare it in code, switch it in Studio',
      fr: 'Déclaré dans le code, activé dans Studio',
    }),
    description: draft({
      en: 'Typed feature flags for the app you already have. Ship the code today, turn it on when you are ready.',
      fr: 'Des feature flags typés pour l’application que vous avez déjà. Livrez le code aujourd’hui, activez-le quand vous êtes prêt.',
    }),
    screenAlt: draft({
      en: 'Feature flags of a project in Intlayer Studio',
      fr: 'Feature flags d’un projet dans Intlayer Studio',
    }),
    steps: [
      {
        key: 'declare',
        title: draft({ en: 'Declare the flag', fr: 'Déclarez le flag' }),
        description: draft({
          en: 'A few lines in your configuration: a type, the allowed values and a default.',
          fr: 'Quelques lignes dans votre configuration : un type, les valeurs possibles et une valeur par défaut.',
        }),
      },
      {
        key: 'read',
        title: draft({
          en: 'Read it where you need it',
          fr: 'Lisez-le où vous voulez',
        }),
        description: draft({
          en: 'useFlag knows your keys and their values, so a typo does not compile.',
          fr: 'useFlag connaît vos clés et leurs valeurs : une faute de frappe ne compile pas.',
        }),
      },
      {
        key: 'studio',
        title: draft({
          en: 'Your flags are now in Studio',
          fr: 'Vos flags sont dans Studio',
        }),
        description: draft({
          en: 'Push the configuration once. Everyone on the team sees the same list, with its values and rules.',
          fr: 'Envoyez la configuration une fois. Toute l’équipe voit la même liste, avec ses valeurs et ses règles.',
        }),
      },
      {
        key: 'switch',
        title: draft({
          en: 'Turn it on without deploying',
          fr: 'Activez-le sans déployer',
        }),
        description: draft({
          en: 'With Live Sync, the app picks up the new value. One more click brings the old one back.',
          fr: 'Avec Live Sync, l’application reçoit la nouvelle valeur. Un clic de plus rétablit l’ancienne.',
        }),
      },
    ],
  },
} satisfies Dictionary;

export default featureFlagsStoryContent;
