import { Check, X } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

type StatusIconProps = {
  status: 'success' | 'error';
};

/** Large tile telling how an operation ended. */
export const StatusIcon: FC<StatusIconProps> = ({ status }) => {
  const Icon = status === 'success' ? Check : X;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'mx-auto my-6 w-fit rounded-2xl p-4 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl',
        status === 'success'
          ? 'bg-success/15 text-success'
          : 'bg-error/15 text-error'
      )}
    >
      <Icon size={32} />
    </div>
  );
};
