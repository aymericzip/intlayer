import { cn } from '@intlayer/design-system/utils';
import type { FC, HTMLAttributes } from 'react';

/** Responsive grid of cards: 1 column on mobile up to 4 on wide screens. */
export const ResponsiveCardGrid: FC<HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn(
      'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4',
      className
    )}
    {...props}
  />
);
