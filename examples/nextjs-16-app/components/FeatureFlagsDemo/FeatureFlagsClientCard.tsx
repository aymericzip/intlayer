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
  // `cta-copy` drives the variant of this dictionary: no selector needed
  const cta = useIntlayer('feature-flags-cta');
  const ctaCopy = useFlag('cta-copy'); // 'default' | 'urgent'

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
    >
      <div
        data-testid="feature-flags-cta"
        data-cta-copy={ctaCopy}
        className="mt-4"
      >
        <h3 className="font-medium">{cta.title}</h3>
        <button type="button" className="my-2 rounded border px-3 py-1">
          {cta.label}
        </button>
        <p className="text-sm">{cta.description}</p>
      </div>
    </FeatureFlagsCard>
  );
};
