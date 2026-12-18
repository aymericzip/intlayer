import type { FlagRegistryValues, FlagValueOf } from 'next-intlayer/flags';
import type { FC, ReactNode } from 'react';

const ACCENT_COLORS = {
  indigo: '#646cff',
  emerald: '#10b981',
  amber: '#f59e0b',
} as const satisfies Record<FlagValueOf<'card-theme'>, string>;

type FeatureFlagsCardProps = {
  testId: string;
  label: ReactNode;
  title: ReactNode;
  description: ReactNode;
  benchmarkText: ReactNode;
  currentValuesTitle: ReactNode;
  cardTheme: FlagValueOf<'card-theme'>;
  flagValues: FlagRegistryValues;
  /** Rendered under the values (the A/B test block of the client card). */
  children?: ReactNode;
};

/**
 * Card shared by the Server Component and the Client Component demos: only
 * where the flag values are read from differs.
 */
export const FeatureFlagsCard: FC<FeatureFlagsCardProps> = ({
  testId,
  label,
  title,
  description,
  benchmarkText,
  currentValuesTitle,
  cardTheme,
  flagValues,
  children,
}) => {
  const accentColor = ACCENT_COLORS[cardTheme];

  return (
    <section
      data-testid={testId}
      data-card-theme={cardTheme}
      className="mt-8 rounded-xl border-2 p-6"
      style={{ borderColor: accentColor, background: `${accentColor}0d` }}
    >
      <p className="font-mono text-sm text-zinc-500">{label}</p>
      <h2 className="mb-3 text-xl font-semibold" style={{ color: accentColor }}>
        {title}
      </h2>
      <p className="mb-2">{description}</p>
      <p className="mb-4">{benchmarkText}</p>
      <h3 className="font-medium">{currentValuesTitle}</h3>
      <ul className="font-mono text-sm">
        {Object.entries(flagValues).map(([flagKey, flagValue]) => (
          <li key={flagKey}>
            {flagKey}: {JSON.stringify(flagValue)}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
};
