import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const tmsStoryContent = {
  key: 'tms-story',
  title: 'Product story: tms',
  description: 'Copy of the scroll-driven landing page proposal, step by step.',
  content: {
    title: draft({
      en: 'Every translation, on one screen',
      fr: 'Toutes vos traductions sur un écran',
    }),
    description: draft({
      en: 'The open-source, self-hosted alternative to Crowdin and Lokalise. Fill the gaps with AI, review in Studio, keep everything in Git.',
      fr: 'L’alternative open source et auto-hébergée à Crowdin et Lokalise. Complétez avec l’IA, relisez dans Studio, gardez tout dans Git.',
    }),
    screenAlt: draft({
      en: 'Checkout texts in English, French, German and Japanese in Intlayer Studio',
      fr: 'Textes du paiement en anglais, français, allemand et japonais dans Intlayer Studio',
    }),
    steps: [
      {
        key: 'missing',
        title: draft({ en: 'See what is missing', fr: 'Voyez ce qui manque' }),
        description: draft({
          en: 'Each row is a text, each column a language. Empty cells are counted, and one shortcut takes you to the next.',
          fr: 'Chaque ligne est un texte, chaque colonne une langue. Les cases vides sont comptées, et un raccourci mène à la suivante.',
        }),
      },
      {
        key: 'fill',
        title: draft({ en: 'Fill it with AI', fr: 'Complétez avec l’IA' }),
        description: draft({
          en: 'One click translates only the empty cells. AI values keep their own mark until someone accepts them.',
          fr: 'Un clic traduit uniquement les cases vides. Les valeurs de l’IA gardent leur propre marque jusqu’à leur validation.',
        }),
      },
      {
        key: 'review',
        title: draft({ en: 'Correct it in place', fr: 'Corrigez sur place' }),
        description: draft({
          en: 'Reviewers type in the cell, only for the languages they handle. Studio can then commit the change to your repository.',
          fr: 'Les relecteurs écrivent dans la case, pour les seules langues dont ils s’occupent. Studio peut ensuite commiter la modification dans votre dépôt.',
        }),
      },
      {
        key: 'point',
        title: draft({
          en: 'Or start from the page',
          fr: 'Ou partez de la page',
        }),
        description: draft({
          en: 'Open your site in the visual editor and pick the text you want to change. No key to look for.',
          fr: 'Ouvrez votre site dans l’éditeur visuel et sélectionnez le texte à changer. Aucune clé à chercher.',
        }),
      },
      {
        key: 'rewrite',
        title: draft({
          en: 'Rewrite it, the page follows',
          fr: 'Réécrivez, la page suit',
        }),
        description: draft({
          en: 'The content opens beside the page. The preview follows what you write, before you publish.',
          fr: 'Le contenu s’ouvre à côté de la page. L’aperçu suit ce que vous écrivez, avant de publier.',
        }),
      },
      {
        key: 'ask',
        title: draft({ en: 'Or just ask', fr: 'Ou demandez au chat' }),
        description: draft({
          en: 'Say what you want in your own words. The assistant finds the content and prepares the change.',
          fr: 'Dites ce que vous voulez avec vos mots. L’assistant trouve le contenu et prépare la modification.',
        }),
      },
      {
        key: 'approve',
        title: draft({
          en: 'Nothing is saved without you',
          fr: 'Rien n’est enregistré sans vous',
        }),
        description: draft({
          en: 'You see every line that changes, then you approve or decline.',
          fr: 'Vous voyez chaque ligne qui change, puis vous approuvez ou refusez.',
        }),
      },
      {
        key: 'manage',
        title: draft({
          en: 'Run the project from one chat',
          fr: 'Pilotez le projet depuis un seul chat',
        }),
        description: draft({
          en: 'Your four languages are up to date. The same chat manages content, tags, flags and experiments.',
          fr: 'Vos quatre langues sont à jour. Le même chat gère les contenus, les tags, les flags et les expériences.',
        }),
      },
    ],
  },
} satisfies Dictionary;

export default tmsStoryContent;
