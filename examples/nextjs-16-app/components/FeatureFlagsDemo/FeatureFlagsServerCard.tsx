import { getFlag, getFlags } from 'next-intlayer/flags';
import { useIntlayer } from 'next-intlayer/server';
import type { FC } from 'react';
import { FeatureFlagsCard } from './FeatureFlagsCard';

/**
 * Server Component: `getFlag` reads the value when the page renders. Under
 * `intlayer live`, a change refreshes the Server Components without a reload.
 */
export const FeatureFlagsServerCard: FC = () => {
  const content = useIntlayer('feature-flags-demo');
  const { serverComponent } = useIntlayer('feature-flags-components');
  const isBenchmarkShown = getFlag('show-benchmark'); // boolean

  return (
    <FeatureFlagsCard
      testId="feature-flags-server"
      label={serverComponent}
      title={content.title}
      description={content.description}
      benchmarkText={
        isBenchmarkShown ? content.benchmarkShown : content.benchmarkHidden
      }
      currentValuesTitle={content.currentValues}
      cardTheme={getFlag('card-theme')} // 'indigo' | 'emerald' | 'amber'
      flagValues={getFlags()}
    />
  );
};
