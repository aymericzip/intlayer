import { Check, Minus, X } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

/** How completely a product covers a capability. */
export type SupportLevel = 'supported' | 'partial' | 'notSupported';

/** Icon of each support level, shared by the badges and the table legends. */
export const SUPPORT_ICONS: Record<SupportLevel, typeof Check> = {
  supported: Check,
  partial: Minus,
  notSupported: X,
};

/**
 * Reads a support level declared as plain text in a dictionary.
 *
 * @param value - `supported`, `partial` or `notSupported`
 * @returns The matching level, or `partial` for any other value.
 */
export const toSupportLevel = (value: string): SupportLevel =>
  Object.hasOwn(SUPPORT_ICONS, value) ? (value as SupportLevel) : 'partial';

type SupportIconProps = {
  level: SupportLevel;
  /** Name of the level, read by screen readers. */
  label?: string;
  /** Marks the Intlayer column: a solid badge instead of a tinted one. */
  isHighlighted?: boolean;
  className?: string;
};

/**
 * Round validation badge used by every comparison table and checklist of the
 * product landing pages, so a "supported" reads the same everywhere.
 */
export const SupportIcon: FC<SupportIconProps> = ({
  level,
  label,
  isHighlighted = false,
  className,
}) => {
  const Icon = SUPPORT_ICONS[level];

  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-full',
        level === 'supported' &&
          (isHighlighted
            ? 'bg-text text-text-opposite'
            : 'bg-text/10 text-foreground'),
        level === 'partial' && 'border border-neutral/30 text-neutral',
        level === 'notSupported' && 'text-neutral/40',
        className
      )}
    >
      <Icon className="size-3.5" strokeWidth={3} aria-hidden />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
};
