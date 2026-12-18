import { type Dictionary, t } from 'intlayer';

/** Tested arm of the `cta-copy` experiment, served when the flag is `urgent`. */
const featureFlagsCtaUrgent = {
  key: 'feature-flags-cta',
  variant: 'urgent',

  content: {
    title: t({
      en: 'A/B test: cta-copy',
      fr: 'Test A/B : cta-copy',
      es: 'Test A/B: cta-copy',
    }),
    label: t({
      en: 'Only 3 spots left, start now',
      fr: 'Plus que 3 places, commencez maintenant',
      es: 'Solo quedan 3 plazas, empieza ya',
    }),
    description: t({
      en: 'Tested arm (urgent). Half of the visitors see this text; force the other arm with ?intlayer_force=cta-copy:default.',
      fr: "Bras testé (urgent). La moitié des visiteurs voit ce texte ; forcez l'autre bras avec ?intlayer_force=cta-copy:default.",
      es: 'Brazo probado (urgent). La mitad de los visitantes ve este texto; fuerza el otro brazo con ?intlayer_force=cta-copy:default.',
    }),
  },
} satisfies Dictionary;

export default featureFlagsCtaUrgent;
