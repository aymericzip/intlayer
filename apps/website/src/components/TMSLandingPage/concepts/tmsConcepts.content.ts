import type { Dictionary } from 'intlayer';
import { draft } from '../../ProductStory/draftCopy';

/** Draft copy of the two TMS page concepts, until one is picked. */
const tmsConceptsContent = {
  key: 'tms-concepts',
  title: 'TMS landing page concepts',
  description:
    'Copy of the scroll-driven design concepts proposed for the TMS landing page.',
  content: {
    primaryAction: draft({
      en: 'Start for free',
      fr: 'Commencer gratuitement',
    }),
    secondaryAction: draft({ en: 'See pricing', fr: 'Voir les tarifs' }),
    layers: {
      title: draft({
        en: 'Translations that live in your codebase',
        fr: 'Des traductions qui vivent dans votre code',
      }),
      description: draft({
        en: 'Intlayer is the open-source, self-hosted alternative to Crowdin and Lokalise.',
        fr: "Intlayer est l'alternative open source et auto-hébergée à Crowdin et Lokalise.",
      }),
      file: {
        title: draft({
          en: 'It starts with a file next to your component',
          fr: 'Tout part d’un fichier, à côté du composant',
        }),
        description: draft({
          en: 'Declare your strings in a typed content file. No export, no upload, and TypeScript tells you when a key is missing.',
          fr: 'Déclarez vos textes dans un fichier typé. Aucun export, aucun envoi, et TypeScript signale les clés manquantes.',
        }),
      },
      locales: {
        title: draft({
          en: 'Then add a layer for each language',
          fr: 'Puis ajoutez un calque par langue',
        }),
        description: draft({
          en: 'One command fills in the missing translations with the AI provider you choose. It reads the component around each string, and leaves existing translations alone.',
          fr: 'Une commande complète les traductions manquantes avec le fournisseur d’IA de votre choix. Elle lit le composant autour de chaque texte et conserve les traductions existantes.',
        }),
      },
      review: {
        title: draft({
          en: 'Reviewers see only the languages they handle',
          fr: 'Chaque relecteur ne voit que ses langues',
        }),
        description: draft({
          en: 'Give a translator access to French and nothing else. They edit in the dashboard, on the live preview, without opening the repository.',
          fr: 'Donnez à un traducteur l’accès au français, et à rien d’autre. Il édite dans le dashboard, sur l’aperçu en direct, sans ouvrir le dépôt.',
        }),
        people: [
          { name: 'Camille Laurent', locale: 'fr' },
          { name: 'Jonas Weber', locale: 'de' },
          { name: 'Salma Haddad', locale: 'ar' },
        ],
      },
      git: {
        title: draft({
          en: 'And it all goes back to Git',
          fr: 'Et tout retourne dans Git',
        }),
        description: draft({
          en: 'Approved edits are committed to your repository, in the same file. Leave whenever you want: the translations are already yours.',
          fr: 'Les modifications validées sont commitées dans votre dépôt, dans le même fichier. Partez quand vous voulez : les traductions sont déjà chez vous.',
        }),
      },
    },
    strings: {
      title: draft({
        en: 'Manage every translation on one screen',
        fr: 'Gérez toutes vos traductions sur un seul écran',
      }),
      description: draft({
        en: 'Intlayer is the open-source, self-hosted alternative to Crowdin and Lokalise.',
        fr: "Intlayer est l'alternative open source et auto-hébergée à Crowdin et Lokalise.",
      }),
      button: {
        title: draft({
          en: 'The same button, in six languages',
          fr: 'Le même bouton, en six langues',
        }),
        description: draft({
          en: 'Text grows, shrinks and changes direction. Translators see it happen in your interface, before your users do.',
          fr: 'Un texte s’allonge, raccourcit, change de sens. Vos traducteurs le voient dans votre interface, avant vos utilisateurs.',
        }),
        characters: draft({ en: 'characters', fr: 'caractères' }),
      },
      bill: {
        title: draft({
          en: 'Per-word pricing multiplies with every language',
          fr: 'Le prix au mot se multiplie à chaque langue',
        }),
        description: draft({
          en: 'Take an app with 10,000 words. On a per-word plan, each language you add is billed again. Intlayer is free or flat rate, and you pay your AI provider directly.',
          fr: 'Prenez une application de 10 000 mots. Au mot, chaque langue ajoutée est facturée à nouveau. Intlayer est gratuit ou au forfait, et vous payez directement votre fournisseur d’IA.',
        }),
        words: draft({ en: 'words billed', fr: 'mots facturés' }),
        languages: draft({ en: 'languages', fr: 'langues' }),
        perWord: draft({ en: 'Priced per word', fr: 'Au mot' }),
        flat: draft({ en: 'Intlayer, flat rate', fr: 'Intlayer, au forfait' }),
      },
      git: {
        title: draft({
          en: 'Approved in the dashboard, committed to your repository',
          fr: 'Validé dans le dashboard, commité dans votre dépôt',
        }),
        description: draft({
          en: 'Translators work on screen, developers review a normal diff. Both are looking at the same file.',
          fr: 'Les traducteurs travaillent à l’écran, les développeurs relisent un diff classique. Tous regardent le même fichier.',
        }),
      },
    },
  },
} satisfies Dictionary;

export default tmsConceptsContent;
