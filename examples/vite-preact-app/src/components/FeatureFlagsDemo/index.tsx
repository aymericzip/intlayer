import type { CSSProperties, FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { type FlagValueOf, useFlag, useFlags } from 'preact-intlayer/flags';
import { Suspense } from 'preact/compat';

const ACCENT_COLORS = {
  indigo: '#646cff',
  emerald: '#10b981',
  amber: '#f59e0b',
} as const satisfies Record<FlagValueOf<'card-theme'>, string>;

const valueList: CSSProperties = {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  fontFamily: 'monospace',
  fontSize: '0.9em',
};

/**
 * Feature flags from a Preact SPA: `useFlag` reads one typed flag, `useFlags`
 * every flag. Both render again when `intlayer live` reports a change.
 */
const FeatureFlagsCard: FunctionComponent = () => {
  const content = useIntlayer('feature-flags-demo');
  const cardTheme = useFlag('card-theme'); // 'indigo' | 'emerald' | 'amber'
  const isBenchmarkShown = useFlag('show-benchmark'); // boolean
  const flagValues = useFlags();
  // `cta-copy` drives the variant of this dictionary: no selector needed
  const cta = useIntlayer('feature-flags-cta');
  const ctaCopy = useFlag('cta-copy'); // 'default' | 'urgent'

  const accentColor = ACCENT_COLORS[cardTheme];

  return (
    <section
      data-testid="feature-flags-demo"
      data-card-theme={cardTheme}
      style={{
        padding: '20px',
        border: `2px solid ${accentColor}`,
        borderRadius: '12px',
        marginTop: '30px',
        background: `${accentColor}0d`,
        textAlign: 'left',
      }}
    >
      <h2 style={{ color: accentColor, marginTop: 0 }}>{content.title}</h2>
      <p>{content.description}</p>
      <p>
        {isBenchmarkShown ? content.benchmarkShown : content.benchmarkHidden}
      </p>
      <h3>{content.currentValues}</h3>
      <ul style={valueList}>
        {Object.entries(flagValues).map(([flagKey, flagValue]) => (
          <li key={flagKey}>
            {flagKey}: {JSON.stringify(flagValue)}
          </li>
        ))}
      </ul>
      <div data-testid="feature-flags-cta" data-cta-copy={ctaCopy}>
        <h3>{cta.title}</h3>
        <button type="button">{cta.label}</button>
        <p>{cta.description}</p>
      </div>
    </section>
  );
};

export const FeatureFlagsDemo: FunctionComponent = () => (
  <Suspense fallback={null}>
    <FeatureFlagsCard />
  </Suspense>
);
