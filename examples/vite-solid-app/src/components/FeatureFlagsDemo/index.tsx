import { useIntlayer } from 'solid-intlayer';
import { type FlagValueOf, useFlag, useFlags } from 'solid-intlayer/flags';
import { For, Loading } from 'solid-js';

const ACCENT_COLORS = {
  indigo: '#646cff',
  emerald: '#10b981',
  amber: '#f59e0b',
} as const satisfies Record<FlagValueOf<'card-theme'>, string>;

const valueList = {
  margin: '0px',
  padding: '0px',
  'list-style': 'none',
  'font-family': 'monospace',
  'font-size': '0.9em',
};

/**
 * Feature flags from a Solid SPA: `useFlag` returns an accessor of one typed
 * flag, `useFlags` of every flag. Both follow the changes of `intlayer live`.
 */
const FeatureFlagsCard = () => {
  const content = useIntlayer('feature-flags-demo');
  const cardTheme = useFlag('card-theme'); // Accessor<'indigo' | 'emerald' | 'amber'>
  const isBenchmarkShown = useFlag('show-benchmark'); // Accessor<boolean>
  const flagValues = useFlags();
  // `cta-copy` drives the variant of this dictionary: no selector needed
  const cta = useIntlayer('feature-flags-cta');
  const ctaCopy = useFlag('cta-copy'); // Accessor<'default' | 'urgent'>

  const accentColor = () => ACCENT_COLORS[cardTheme()];

  return (
    <section
      data-testid="feature-flags-demo"
      data-card-theme={cardTheme()}
      style={{
        padding: '20px',
        border: `2px solid ${accentColor()}`,
        'border-radius': '12px',
        'margin-top': '30px',
        background: `${accentColor()}0d`,
        'text-align': 'left',
      }}
    >
      <h2 style={{ color: accentColor(), 'margin-top': '0px' }}>
        {content.title}
      </h2>
      <p>{content.description}</p>
      <p>
        {isBenchmarkShown() ? content.benchmarkShown : content.benchmarkHidden}
      </p>
      <h3>{content.currentValues}</h3>
      <ul style={valueList}>
        <For each={Object.entries(flagValues())}>
          {([flagKey, flagValue]) => (
            <li>
              {flagKey}: {JSON.stringify(flagValue)}
            </li>
          )}
        </For>
      </ul>
      <div data-testid="feature-flags-cta" data-cta-copy={ctaCopy()}>
        <h3>{cta.title}</h3>
        <button type="button">{cta.label}</button>
        <p>{cta.description}</p>
      </div>
    </section>
  );
};

export const FeatureFlagsDemo = () => (
  <Loading fallback={null}>
    <FeatureFlagsCard />
  </Loading>
);
