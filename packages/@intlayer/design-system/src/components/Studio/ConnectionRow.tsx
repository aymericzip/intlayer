import { CircleCheck } from '@components/Icons';
import type { FC, ReactNode } from 'react';

type ConnectionRowProps = {
  Icon: FC<{ className?: string }>;
  name: ReactNode;
  description?: ReactNode;
  isConnected: boolean;
  /** Button at the end of the row. */
  action: ReactNode;
};

/** Sign-in account of a list: its logo, marked once connected, and a button. */
export const ConnectionRow: FC<ConnectionRowProps> = ({
  Icon,
  name,
  description,
  isConnected,
  action,
}) => (
  <li className="flex h-16 items-center justify-between gap-4 border-t border-neutral/10 first:border-t-0">
    <div className="flex items-center gap-3">
      <div className="relative shrink-0">
        <div className="flex size-10 items-center justify-center">
          <Icon className="h-6 w-6" />
        </div>
        {isConnected && (
          <CircleCheck className="absolute -inset-e-0.5 -bottom-0.5 h-4 w-4 rounded-full bg-card text-success" />
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-text">{name}</p>
        <p className="text-xs text-neutral">{description}</p>
      </div>
    </div>
    {action}
  </li>
);
