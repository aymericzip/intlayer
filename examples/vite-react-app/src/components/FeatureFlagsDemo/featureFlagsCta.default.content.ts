import { type Dictionary, t } from 'intlayer';

/** Control arm of the `cta-copy` experiment: the default entry. */
const featureFlagsCtaDefault = {
  key: 'feature-flags-cta',

  content: {
    title: t({
      en: 'A/B test: cta-copy',
      fr: 'Test A/B : cta-copy',
      it: 'Test A/B: cta-copy',
    }),
    label: t({
      en: 'Start your free trial',
      fr: 'Démarrer votre essai gratuit',
      it: 'Inizia la prova gratuita',
    }),
    description: t({
      en: 'Control arm (default). Half of the visitors see this text; force the other arm with ?intlayer_force=cta-copy:urgent.',
      fr: "Bras de contrôle (default). La moitié des visiteurs voit ce texte ; forcez l'autre bras avec ?intlayer_force=cta-copy:urgent.",
      it: "Braccio di controllo (default). Metà dei visitatori vede questo testo; forza l'altro braccio con ?intlayer_force=cta-copy:urgent.",
    }),
  },
} satisfies Dictionary;

export default featureFlagsCtaDefault;
