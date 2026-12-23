import { Container } from '@intlayer/design-system/container';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

type ComparisonPanelProps = {
  /** Horizontal place and width of the Intlayer column. */
  className: string;
};

/**
 * Raised panel behind the Intlayer column of a comparison table. A table
 * column cannot be wrapped: the panel sits under the table, in a `relative`
 * parent of the same size.
 */
export const ComparisonPanel: FC<ComparisonPanelProps> = ({ className }) => (
  <Container
    aria-hidden
    roundedSize="2xl"
    transparency="none"
    border
    className={cn(
      'pointer-events-none absolute inset-y-0 border-text/10',
      className
    )}
  />
);
