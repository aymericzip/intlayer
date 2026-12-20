import { cn } from '@intlayer/design-system/utils';
import type { LucideIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';

type EmptyStateProps = {
  /** Icon shown above the title. */
  Icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  /** Actions shown under the description: buttons, commands. */
  children?: ReactNode;
  className?: string;
};

/** Shared empty state of a page or a list: icon, title, description, actions. */
export const EmptyState: FC<EmptyStateProps> = ({
  Icon,
  title,
  description,
  children,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col items-center gap-4 py-16 text-center',
      className
    )}
  >
    <Icon className="mb-2 size-8 text-neutral" aria-hidden />
    <p className="text-lg font-medium">{title}</p>
    {description && (
      <p className="max-w-xl text-sm text-neutral">{description}</p>
    )}
    {children && (
      <div className="mt-2 flex max-w-full flex-col items-center gap-2">
        {children}
      </div>
    )}
  </div>
);
