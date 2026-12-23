import type { ComponentChildren, FunctionComponent } from 'preact';
import { cn } from './cn';

type PanelProps = {
  /** Small heading of the panel, usually the API it demonstrates. */
  title?: ComponentChildren;
  className?: string;
  children: ComponentChildren;
};

/** A bordered sub-section of a card. */
export const Panel: FunctionComponent<PanelProps> = ({
  title,
  className,
  children,
}) => (
  <div className={cn('rounded-xl border border-border bg-card p-4', className)}>
    {title && (
      <div className="mb-3 text-xs font-medium text-neutral">{title}</div>
    )}
    {children}
  </div>
);
