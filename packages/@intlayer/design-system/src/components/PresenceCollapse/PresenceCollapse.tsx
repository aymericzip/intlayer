'use client';

import { usePresence } from '@hooks/usePresence';
import { cn } from '@utils/cn';
import type { FC, PropsWithChildren } from 'react';

type PresenceCollapseProps = PropsWithChildren<{
  /** Whether the content is shown. */
  isOpen: boolean;
  className?: string;
}>;

/**
 * Unfolds its content when it opens and folds it before removing it. Unlike
 * `MaxHeightSmoother`, the content is not rendered while closed.
 *
 * @example
 * ```tsx
 * <PresenceCollapse isOpen={hasDetails}>
 *   <FormInput name="details" />
 * </PresenceCollapse>
 * ```
 */
export const PresenceCollapse: FC<PresenceCollapseProps> = ({
  isOpen,
  className,
  children,
}) => {
  const { isMounted, ref } = usePresence<HTMLDivElement>(isOpen);

  if (!isMounted) return null;

  return (
    <div
      ref={ref}
      inert={!isOpen}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
        isOpen
          ? 'grid-rows-[1fr] opacity-100 starting:grid-rows-[0fr] starting:opacity-0'
          : 'grid-rows-[0fr] opacity-0',
        className
      )}
    >
      {/* The padding, offset by the margin, leaves room for the focus rings */}
      <div className="-m-1 min-h-0 min-w-0 overflow-hidden p-1">{children}</div>
    </div>
  );
};
