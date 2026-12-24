import {
  SquareGlyph,
  type SquareGlyphName,
} from '@intlayer/design-system/square-glyph';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { UPPER_THIRD_CLASS_NAME } from './upperThird';

type EmptyStateProps = {
  /** Icon drawn in squares above the title. */
  glyph: SquareGlyphName;
  title: ReactNode;
  description?: ReactNode;
  /** Actions shown under the description: buttons, commands. */
  children?: ReactNode;
  /**
   * `sm` fits a section, a panel or a modal; `md` fills a page or a list, and
   * sits a third of the way down the height left by its flex parent.
   */
  size?: 'sm' | 'md';
  /** `alert` announces the state to screen readers, for an error. */
  role?: 'alert';
  className?: string;
};

/**
 * Shared empty state: glyph, title, description, actions. It never draws its own
 * frame, so do not wrap it in a bordered container.
 */
export const EmptyState: FC<EmptyStateProps> = ({
  glyph,
  title,
  description,
  children,
  size = 'md',
  role,
  className,
}) => (
  <div
    role={role}
    className={cn(
      'flex w-full min-w-0 flex-col items-center px-4 text-center',
      size === 'sm'
        ? 'gap-2 py-8'
        : [UPPER_THIRD_CLASS_NAME, 'gap-4 self-stretch py-12'],
      className
    )}
  >
    <div className="mb-2">
      <SquareGlyph name={glyph} size={size} />
    </div>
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
