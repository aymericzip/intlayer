import { type Dictionary, t } from 'intlayer';

/** Texts of the feature flags demo card. */
const featureFlagsDemoContent = {
  key: 'feature-flags-demo',

  content: {
    title: t({
      en: 'Feature flags',
      fr: 'Feature flags',
      it: 'Feature flags',
    }),
    description: t({
      en: 'Declared in intlayer.config.ts and read with useFlag. Edit .intlayer/flag/flags.json, or switch them in the CMS while intlayer live runs: this card updates without a reload.',
      fr: "Déclarés dans intlayer.config.ts et lus avec useFlag. Modifiez .intlayer/flag/flags.json, ou basculez-les dans le CMS pendant qu'intlayer live tourne : cette carte se met à jour sans rechargement.",
      it: 'Dichiarati in intlayer.config.ts e letti con useFlag. Modifica .intlayer/flag/flags.json, o cambiali nel CMS mentre intlayer live è in esecuzione: questa scheda si aggiorna senza ricaricare.',
    }),
    currentValues: t({
      en: 'Current values (useFlags)',
      fr: 'Valeurs courantes (useFlags)',
      it: 'Valori correnti (useFlags)',
    }),
    benchmarkShown: t({
      en: 'The benchmark table is shown (show-benchmark).',
      fr: 'Le tableau de benchmark est affiché (show-benchmark).',
      it: 'La tabella di benchmark è visibile (show-benchmark).',
    }),
    benchmarkHidden: t({
      en: 'The benchmark table is hidden (show-benchmark).',
      fr: 'Le tableau de benchmark est masqué (show-benchmark).',
      it: 'La tabella di benchmark è nascosta (show-benchmark).',
    }),
  },
} satisfies Dictionary;

export default featureFlagsDemoContent;
