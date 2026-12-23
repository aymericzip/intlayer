import type { Dictionary } from 'intlayer';
import { draft } from '../draftCopy';

const studioStoryContent = {
  key: 'studio-story-ui',
  title: 'Studio in the product stories',
  description:
    'Interface texts of the Studio rebuilt in HTML with sample data for the landing pages.',
  content: {
    searchLabel: draft({ en: 'Search…', fr: 'Rechercher…' }),
    missingLabel: draft({ en: 'Missing', fr: 'Manquants' }),
    filledLabel: draft({ en: 'AI-filled', fr: 'Remplis par IA' }),
    emptyLabel: draft({ en: 'Empty', fr: 'Vide' }),
    fillLabel: draft({ en: 'Translate missing', fr: 'Traduire les manquants' }),
    lamp: draft({ en: 'Desk lamp', fr: 'Lampe de bureau' }),
    chair: draft({ en: 'Oak chair', fr: 'Chaise en chêne' }),
    totalLabel: draft({ en: 'Total', fr: 'Total' }),
    selectHint: draft({
      en: 'Press and hold to edit this text',
      fr: 'Maintenez pour modifier ce texte',
    }),
    panelTitle: draft({ en: 'Content', fr: 'Contenu' }),
    publishLabel: draft({ en: 'Publish', fr: 'Publier' }),
    chatTitle: draft({ en: 'AI assistant', fr: 'Assistant IA' }),
    chatGreeting: draft({
      en: 'Hey! How can I help you with your project?',
      fr: 'Bonjour ! Comment puis-je vous aider sur votre projet ?',
    }),
    chatPlaceholder: draft({
      en: 'Ask me anything…',
      fr: 'Posez-moi une question…',
    }),
    chatRequest: draft({
      en: 'Rename the checkout button to “Pay now” in every language',
      fr: 'Renomme le bouton de paiement en « Payer » dans toutes les langues',
    }),
    chatProposal: draft({
      en: 'The change is ready in your four languages. Check it before it is saved.',
      fr: 'La modification est prête dans vos quatre langues. Vérifiez-la avant l’enregistrement.',
    }),
    chatApproval: draft({
      en: 'Change approved.',
      fr: 'Modification approuvée.',
    }),
    chatResult: draft({
      en: 'Done. The button is up to date in English, French, German and Japanese.',
      fr: 'C’est fait. Le bouton est à jour en anglais, français, allemand et japonais.',
    }),
    sendLabel: draft({ en: 'Send', fr: 'Envoyer' }),
    reviewTitle: draft({
      en: 'Review this change',
      fr: 'Vérifiez cette modification',
    }),
    reviewSummary: draft({
      en: 'Renames the checkout button in every language.',
      fr: 'Renomme le bouton de paiement dans toutes les langues.',
    }),
    approveLabel: draft({ en: 'Approve', fr: 'Approuver' }),
    declineLabel: draft({ en: 'Decline', fr: 'Refuser' }),
  },
} satisfies Dictionary;

export default studioStoryContent;
