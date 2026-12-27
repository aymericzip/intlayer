import { buttonVariants } from '@components/Button';
import type { ComponentProps, FC, ReactNode } from 'react';

type ProviderTileProps = Omit<ComponentProps<'button'>, 'name'> & {
  logo: ReactNode;
  name: ReactNode;
  isSelected?: boolean;
};

/**
 * Stacked logo + name tile. A native button styled with `buttonVariants`:
 * `Button` wraps its children in a single-line truncated span.
 */
export const ProviderTile: FC<ProviderTileProps> = ({
  logo,
  name,
  isSelected = false,
  ...props
}) => (
  <button
    type="button"
    aria-pressed={isSelected}
    className={buttonVariants({
      variant: isSelected ? 'default' : 'fade',
      color: 'text',
      size: 'custom',
      roundedSize: 'sm',
      className: 'w-full min-w-0 flex-col gap-2.5 px-3 pt-5 pb-4',
    })}
    {...props}
  >
    {logo}
    <span className="text-sm">{name}</span>
  </button>
);
