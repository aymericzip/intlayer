import { cn } from '@intlayer/design-system/utils';
import type { ComponentType, FC, ReactNode } from 'react';
import { UPPER_THIRD_CLASS_NAME } from './upperThird';

type EmptyStateProps = {
  /** Icon or logo shown above the title. */
  Icon: ComponentType<{ className?: string }>;
  title: ReactNode;
  description?: ReactNode;
  /** Actions shown under the description: buttons, commands. */
  children?: ReactNode;
  /**
   * `sm` fits a section, a panel or a modal; `md` fills a page or a list, and
   * sits a third of the way down the height left by its flex parent.
   */
  size?: 'sm' | 'md';
  className?: string;
};

/**
 * Shared empty state: icon, title, description, actions. It never draws its own
 * frame, so do not wrap it in a bordered container.
 */
export const EmptyState: FC<EmptyStateProps> = ({
  Icon,
  title,
  description,
  children,
  size = 'md',
  className,
}) => (
  <div
    className={cn(
      'flex w-full min-w-0 flex-col items-center px-4 text-center',
      size === 'sm'
        ? 'gap-2 py-8'
        : [UPPER_THIRD_CLASS_NAME, 'gap-4 self-stretch py-12'],
      className
    )}
  >
    <span className="mb-2 text-neutral" aria-hidden>
      <Icon className={size === 'sm' ? 'size-6' : 'size-8'} />
    </span>
    <p
      className={cn(
        'max-w-xl font-medium text-balance text-text',
        size === 'sm' ? 'text-sm' : 'text-lg'
      )}
    >
      {title}
    </p>
    {description && (
      <p className="max-w-xl text-sm text-balance text-neutral">
        {description}
      </p>
    )}
    {children && (
      <div className="mt-2 flex max-w-full flex-col items-center gap-2">
        {children}
      </div>
    )}
  </div>
);
