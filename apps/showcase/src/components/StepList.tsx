import { Check, X } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

export type StepStatus = 'pending' | 'active' | 'done' | 'error';

const StepIcon: FC<{ status: StepStatus }> = ({ status }) => {
  if (status === 'active') return <Loader isLoading className="size-5" />;
  if (status === 'done') {
    return <Check aria-hidden className="size-4 text-success" />;
  }
  if (status === 'error') {
    return <X aria-hidden className="size-4 text-error" />;
  }

  return <span aria-hidden className="size-2 rounded-[2px] bg-text/20" />;
};

type StepListProps = {
  steps: { id: string; label: ReactNode; status: StepStatus }[];
};

/** Steps of a running operation, with the state of each one. */
export const StepList: FC<StepListProps> = ({ steps }) => (
  <ol aria-live="polite" className="flex w-full flex-col gap-4 py-4 text-sm">
    {steps.map(({ id, label, status }) => (
      <li
        key={id}
        aria-current={status === 'active' ? 'step' : undefined}
        className={cn(
          'flex items-center gap-3',
          status === 'pending' ? 'text-muted-foreground' : 'text-text',
          status === 'error' && 'text-error'
        )}
      >
        <span className="flex size-5 shrink-0 items-center justify-center">
          <StepIcon status={status} />
        </span>
        {label}
      </li>
    ))}
  </ol>
);
