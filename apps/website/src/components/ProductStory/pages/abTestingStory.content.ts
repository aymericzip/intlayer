import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const abTestingStoryContent = {
  key: 'ab-testing-story',
  title: 'Product story: ab-testing',
  description: 'Copy of the scroll-driven landing page proposal, step by step.',
  content: {
    title: draft({
      en: 'Test a headline like you ship a feature',
      fr: 'Testez un titre comme on livre une feature',
    }),
    description: draft({
      en: 'Write the variant next to the original, split your visitors, and let Studio tell you which one wins.',
      fr: 'Écrivez la variante à côté de l’original, répartissez vos visiteurs, et laissez Studio désigner la gagnante.',
    }),
    screenAlt: draft({
      en: 'Results of an experiment in Intlayer Studio',
      fr: 'Résultats d’une expérience dans Intlayer Studio',
    }),
    steps: [
      {
        key: 'variant',
        title: draft({ en: 'Write the variant', fr: 'Écrivez la variante' }),
        description: draft({
          en: 'A second content file, with only the texts that change. The rest comes from the original.',
          fr: 'Un second fichier de contenu, avec seulement les textes qui changent. Le reste vient de l’original.',
        }),
      },
      {
        key: 'split',
        title: draft({
          en: 'Split your visitors',
          fr: 'Répartissez vos visiteurs',
        }),
        description: draft({
          en: 'A flag picks the variant, and an experiment decides who sees which one.',
          fr: 'Un flag choisit la variante, et une expérience décide qui voit laquelle.',
        }),
      },
      {
        key: 'track',
        title: draft({ en: 'Track what matters', fr: 'Mesurez ce qui compte' }),
        description: draft({
          en: 'One call on the button you want people to click.',
          fr: 'Un appel sur le bouton que vous voulez voir cliqué.',
        }),
      },
      {
        key: 'results',
        title: draft({
          en: 'Studio does the maths',
          fr: 'Studio fait les calculs',
        }),
        description: draft({
          en: 'Rate, lift and chance to win for each variant, in every language you serve.',
          fr: 'Taux, progression et chances de gagner de chaque variante, dans toutes vos langues.',
        }),
      },
      {
        key: 'promote',
        title: draft({ en: 'Promote the winner', fr: 'Adoptez la gagnante' }),
        description: draft({
          en: 'Serve it to everyone from Studio, or merge it into the original content.',
          fr: 'Servez-la à tout le monde depuis Studio, ou fusionnez-la avec le contenu d’origine.',
        }),
      },
    ],
  },
} satisfies Dictionary;

export default abTestingStoryContent;
