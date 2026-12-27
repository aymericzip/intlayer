import { Check } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EXPERIMENT_WIZARD_STEPS } from '../utils/experimentUtils';

type WizardStepperProps = {
  stepIndex: number;
  /** Steps after this one stay closed: a previous step is incomplete. */
  lastReachableStepIndex: number;
  onSelect: (stepIndex: number) => void;
};

/** Progress of the wizard; completed steps can be reopened. */
export const WizardStepper: FC<WizardStepperProps> = ({
  stepIndex,
  lastReachableStepIndex,
  onSelect,
}) => {
  const { wizard } = useIntlayer('experiments-dashboard');

  return (
    <nav aria-label={wizard.stepsLabel.value}>
      <ol className="flex items-center gap-2 text-sm">
        {EXPERIMENT_WIZARD_STEPS.map((step, index) => {
          const isCurrent = index === stepIndex;
          const isCompleted = index < stepIndex;

          return (
            <li
              key={step}
              className={cn(
                'flex items-center gap-2',
                index > 0 &&
                  'flex-1 before:h-px before:min-w-2 before:flex-1 before:bg-neutral/40'
              )}
            >
              <button
                type="button"
                aria-label={wizard.steps[step].value}
                aria-current={isCurrent ? 'step' : undefined}
                disabled={isCurrent || index > lastReachableStepIndex}
                onClick={() => onSelect(index)}
                className={cn(
                  'flex items-center gap-2 rounded-lg text-neutral transition-colors enabled:cursor-pointer enabled:hover:text-text',
                  isCurrent && 'font-medium text-text'
                )}
              >
                <span
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full border border-neutral/50 text-xs tabular-nums',
                    (isCurrent || isCompleted) &&
                      'border-text bg-text text-text-opposite'
                  )}
                  aria-hidden
                >
                  {isCompleted ? <Check className="size-3.5" /> : index + 1}
                </span>
                <span className={cn(!isCurrent && 'max-md:hidden')}>
                  {wizard.steps[step]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
