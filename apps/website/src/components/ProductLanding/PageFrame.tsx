import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren } from 'react';

type PageFrameProps = PropsWithChildren<{
  /** Classes of the full-width wrapper, which draws the top hairline. */
  className?: string;
}>;

/**
 * Width of the home page, closed by a hairline on each side. Meant for the
 * demos, which very wide screens would stretch. Narrow centered sections, such
 * as comparisons and questions, do not need it.
 */
export const PageFrame: FC<PageFrameProps> = ({ className, children }) => (
  <div className={cn('border-t border-neutral', className)}>
    <div className="relative mx-auto w-full max-w-325 border-neutral xl:border-x">
      {children}
    </div>
  </div>
);
