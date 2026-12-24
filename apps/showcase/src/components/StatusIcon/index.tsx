import { cn } from '@intlayer/design-system/utils';
import { Check, X } from 'lucide-react';
import type { FC } from 'react';

type StatusIconProps = {
  status: 'success' | 'error';
};

/** Large round icon telling how an operation ended. */
export const StatusIcon: FC<StatusIconProps> = ({ status }) => {
  const Icon = status === 'success' ? Check : X;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'm-auto my-4 aspect-square w-fit rounded-full p-5',
        status === 'success'
          ? 'bg-success/15 text-success'
          : 'bg-error/15 text-error'
      )}
    >
      <Icon size={40} />
    </div>
  );
};
