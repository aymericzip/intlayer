import type { FC, ReactNode } from 'react';
import { cn } from './cn';

type PanelProps = {
  /** Small heading of the panel, usually the API it demonstrates. */
  title?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A bordered sub-section of a card. */
export const Panel: FC<PanelProps> = ({ title, className, children }) => (
  <div className={cn('rounded-xl border border-border bg-card p-4', className)}>
    {title && (
      <div className="mb-3 text-xs font-medium text-neutral">{title}</div>
    )}
    {children}
  </div>
);
