import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useStep } from './useStep';

/** Tells how much of the onboarding is left. */
export const StepProgress: FC = () => {
  const { stepCount } = useIntlayer('step-layout');
  const { stepIndex, stepCount: total } = useStep();

  return (
    <div className="mb-10 flex flex-col items-center gap-3">
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1.5 w-10',
              index <= stepIndex ? 'bg-text' : 'bg-text/15'
            )}
          />
        ))}
      </div>
      <p className="text-sm text-neutral">
        {stepCount({ current: stepIndex + 1, total })}
      </p>
    </div>
  );
};
