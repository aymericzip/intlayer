import type { IconComponent } from '@components/Icons';
import { cn } from '@utils/cn';
import type { FC, ReactNode } from 'react';
import { Loader } from '../Loader';

/**
 * Class of a button or link showing `ExpandingContent`: a 36px square at rest,
 * as wide as its label once expanded.
 */
export const EXPANDING_BUTTON_CLASS_NAME =
  'group/expanding h-9 min-w-9 shrink-0 text-sm' as const;

export type ExpandingContentProps = {
  /** Icon always shown. */
  Icon?: FC | IconComponent;
  /** Class of the icon. */
  iconClassName?: string;
  /** Replaces the icon with a spinner. */
  isLoading?: boolean;
  /** Label revealed on hover and keyboard focus. */
  children: ReactNode;
  /** Class of the revealed label. */
  className?: string;
};

/**
 * Icon followed by a label that unfolds on hover and keyboard focus.
 *
 * The label also stays unfolded while the popover around the button is
 * hovered, and on devices that cannot hover. The parent needs
 * `EXPANDING_BUTTON_CLASS_NAME` and an accessible name.
 */
export const ExpandingContent: FC<ExpandingContentProps> = ({
  Icon,
  iconClassName,
  isLoading = false,
  children,
  className,
}) => (
  <>
    <span className="flex w-8.5 shrink-0 items-center justify-center">
      {Icon && !isLoading && (
        <Icon
          className={cn('size-4 shrink-0', iconClassName)}
          aria-hidden="true"
        />
      )}
      <Loader
        className={cn('size-4 shrink-0', iconClassName)}
        isLoading={isLoading}
        aria-hidden="true"
        data-testid="loader"
      />
    </span>
    <span
      className={cn(
        'grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-300 ease-out motion-reduce:transition-none',
        'group-hover/expanding:grid-cols-[1fr] group-hover/expanding:opacity-100',
        'group-focus-visible/expanding:grid-cols-[1fr] group-focus-visible/expanding:opacity-100',
        'group-aria-expanded/expanding:grid-cols-[1fr] group-aria-expanded/expanding:opacity-100',
        // Around the button: keeps the label while its popover is in use, and
        // reveals the label of a disabled button, which gets no pointer event
        'group-hover/popover:grid-cols-[1fr] group-hover/popover:opacity-100',
        'group-hover/hint:grid-cols-[1fr] group-hover/hint:opacity-100',
        '[@media(hover:none)]:grid-cols-[1fr] [@media(hover:none)]:opacity-100',
        className
      )}
    >
      <span className="min-w-0 overflow-hidden whitespace-nowrap">
        <span className="block pe-3">{children}</span>
      </span>
    </span>
  </>
);
