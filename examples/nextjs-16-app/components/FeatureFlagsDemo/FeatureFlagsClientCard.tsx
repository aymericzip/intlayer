'use client';

import { useIntlayer } from 'next-intlayer';
import { useFlag, useFlags } from 'next-intlayer/flags';
import type { FC } from 'react';
import { FeatureFlagsCard } from './FeatureFlagsCard';

/**
 * Client Component: `useFlag` renders again when the value changes.
 */
export const FeatureFlagsClientCard: FC = () => {
  const content = useIntlayer('feature-flags-demo');
  const { clientComponent } = useIntlayer('feature-flags-components');
  const isBenchmarkShown = useFlag('show-benchmark'); // boolean
  const cardTheme = useFlag('card-theme'); // 'indigo' | 'emerald' | 'amber'
  const flagValues = useFlags();

  return (
    <FeatureFlagsCard
      testId="feature-flags-client"
      label={clientComponent}
      title={content.title}
      description={content.description}
      benchmarkText={
        isBenchmarkShown ? content.benchmarkShown : content.benchmarkHidden
      }
      currentValuesTitle={content.currentValues}
      cardTheme={cardTheme}
      flagValues={flagValues}
    />
  );
};
