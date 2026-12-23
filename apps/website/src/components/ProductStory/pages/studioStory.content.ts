import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const studioStoryContent = {
  key: 'studio-story',
  title: 'Product story: studio',
  description: 'Copy of the scroll-driven landing page proposal, step by step.',
  content: {
    title: draft({
      en: 'Edit your site on your site',
      fr: 'Modifiez votre site depuis votre site',
    }),
    description: draft({
      en: 'Intlayer Studio is a visual CMS for the app you already have. Your team changes the content, you keep the code.',
      fr: 'Intlayer Studio est un CMS visuel pour l’application que vous avez déjà. Votre équipe change le contenu, vous gardez le code.',
    }),
    screenAlt: draft({
      en: 'A web page open in the visual editor of Intlayer Studio',
      fr: 'Une page web ouverte dans l’éditeur visuel d’Intlayer Studio',
    }),
    steps: [
      {
        key: 'point',
        title: draft({ en: 'Point at a text', fr: 'Pointez un texte' }),
        description: draft({
          en: 'Your real page opens in Studio. Hover to see what can be edited, then press and hold to pick it.',
          fr: 'Votre vraie page s’ouvre dans Studio. Survolez pour voir ce qui est modifiable, puis maintenez pour sélectionner.',
        }),
      },
      {
        key: 'open',
        title: draft({
          en: 'Its content opens beside it',
          fr: 'Son contenu s’ouvre à côté',
        }),
        description: draft({
          en: 'Studio finds the right entry, with the name of its file. Nobody has to look for a key.',
          fr: 'Studio trouve la bonne entrée, avec le nom de son fichier. Personne n’a de clé à chercher.',
        }),
      },
      {
        key: 'type',
        title: draft({
          en: 'Rewrite, and watch the page follow',
          fr: 'Réécrivez, la page suit',
        }),
        description: draft({
          en: 'The preview updates before anything is published. Discard it, or publish when it reads well.',
          fr: 'L’aperçu change avant toute publication. Annulez, ou publiez quand le texte vous convient.',
        }),
      },
      {
        key: 'all',
        title: draft({
          en: 'Find the rest in one list',
          fr: 'Retrouvez le reste dans une liste',
        }),
        description: draft({
          en: 'Every piece of content, with its tags and last update. Create, filter and open entries without a deployment.',
          fr: 'Tous vos contenus, avec leurs tags et leur dernière mise à jour. Créez, filtrez et ouvrez sans déploiement.',
        }),
      },
    ],
  },
} satisfies Dictionary;

export default studioStoryContent;
