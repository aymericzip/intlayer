import type { CSSProperties, FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { type FlagValueOf, useFlag, useFlags } from 'react-intlayer/flags';

/**
 * Feature flags from a Vite SPA: `useFlag` reads one typed flag, `useFlags`
 * every flag. Both render again when a value changes.
 */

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

export const FeatureFlagsDemo: FC = () => {
  const content = useIntlayer('feature-flags-demo');
  const cardTheme = useFlag('card-theme'); // 'indigo' | 'emerald' | 'amber'
  const isBenchmarkShown = useFlag('show-benchmark'); // boolean
  const flagValues = useFlags();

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
    </section>
  );
};
