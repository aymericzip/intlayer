import { type Dictionary, t } from 'intlayer';

/** Texts of the feature flags demo cards (same key as examples/vite-react-app). */
const featureFlagsDemoContent = {
  key: 'feature-flags-demo',

  content: {
    title: t({
      en: 'Feature flags',
      fr: 'Feature flags',
      es: 'Feature flags',
    }),
    description: t({
      en: 'Declared in intlayer.config.ts and read with useFlag. Edit .intlayer/flag/flags.json, or switch them in the CMS while intlayer live runs: this card updates without a reload.',
      fr: "Déclarés dans intlayer.config.ts et lus avec useFlag. Modifiez .intlayer/flag/flags.json, ou basculez-les dans le CMS pendant qu'intlayer live tourne : cette carte se met à jour sans rechargement.",
      es: 'Declarados en intlayer.config.ts y leídos con useFlag. Edita .intlayer/flag/flags.json, o cámbialos en el CMS mientras intlayer live se ejecuta: esta tarjeta se actualiza sin recargar.',
    }),
    currentValues: t({
      en: 'Current values (useFlags)',
      fr: 'Valeurs courantes (useFlags)',
      es: 'Valores actuales (useFlags)',
    }),
    benchmarkShown: t({
      en: 'The benchmark table is shown (show-benchmark).',
      fr: 'Le tableau de benchmark est affiché (show-benchmark).',
      es: 'La tabla de benchmark está visible (show-benchmark).',
    }),
    benchmarkHidden: t({
      en: 'The benchmark table is hidden (show-benchmark).',
      fr: 'Le tableau de benchmark est masqué (show-benchmark).',
      es: 'La tabla de benchmark está oculta (show-benchmark).',
    }),
  },
} satisfies Dictionary;

export default featureFlagsDemoContent;
