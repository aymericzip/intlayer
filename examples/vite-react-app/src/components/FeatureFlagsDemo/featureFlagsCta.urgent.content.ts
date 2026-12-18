import { type Dictionary, t } from 'intlayer';

/** Tested arm of the `cta-copy` experiment, served when the flag is `urgent`. */
const featureFlagsCtaUrgent = {
  key: 'feature-flags-cta',
  variant: 'urgent',

  content: {
    title: t({
      en: 'A/B test: cta-copy',
      fr: 'Test A/B : cta-copy',
      it: 'Test A/B: cta-copy',
    }),
    label: t({
      en: 'Only 3 spots left, start now',
      fr: 'Plus que 3 places, commencez maintenant',
      it: 'Solo 3 posti rimasti, inizia ora',
    }),
    description: t({
      en: 'Tested arm (urgent). Half of the visitors see this text; force the other arm with ?intlayer_force=cta-copy:default.',
      fr: "Bras testé (urgent). La moitié des visiteurs voit ce texte ; forcez l'autre bras avec ?intlayer_force=cta-copy:default.",
      it: "Braccio testato (urgent). Metà dei visitatori vede questo testo; forza l'altro braccio con ?intlayer_force=cta-copy:default.",
    }),
  },
} satisfies Dictionary;

export default featureFlagsCtaUrgent;
