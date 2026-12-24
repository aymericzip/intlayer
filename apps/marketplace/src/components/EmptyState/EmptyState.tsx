import {
  SquareGlyph,
  type SquareGlyphName,
} from '@intlayer/design-system/square-glyph';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

type EmptyStateProps = {
  /** Icon drawn in squares above the title. */
  glyph: SquareGlyphName;
  title: ReactNode;
  description?: ReactNode;
  /** Actions shown under the description: buttons, commands. */
  children?: ReactNode;
  className?: string;
};

/** Shared empty state of a page or a list: glyph, title, description, actions. */
export const EmptyState: FC<EmptyStateProps> = ({
  glyph,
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
    <div className="mb-2">
      <SquareGlyph name={glyph} />
    </div>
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
