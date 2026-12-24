import { TechLogo, type TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

type EntityLogoProps = {
  /** Name of the project or organization: its first letter is the fallback. */
  name: string;
  /** Logo shown instead of the first letter. */
  logo?: TechLogoName;
  /** Tooltip of the tile, e.g. the framework name. */
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
};

const TILE_CLASS_NAMES = {
  sm: 'size-5 rounded-md text-[0.65rem]',
  md: 'size-7 rounded-lg text-xs',
  lg: 'size-10 rounded-xl text-base',
  xl: 'size-16 rounded-2xl text-2xl',
} as const satisfies Record<
  NonNullable<EntityLogoProps['size']>,
  `size-${string}`
>;

/**
 * Identifies a project or an organization in a list: its bare logo, or an
 * outlined tile with its first letter.
 */
export const EntityLogo: FC<EntityLogoProps> = ({
  name,
  logo,
  title,
  size = 'md',
  className,
}) => (
  <span
    aria-hidden
    title={title}
    className={cn(
      'flex shrink-0 items-center justify-center font-semibold text-text',
      TILE_CLASS_NAMES[size],
      !logo && 'bg-background inset-ring inset-ring-text/15',
      className
    )}
  >
    {logo ? (
      <TechLogo
        name={logo}
        className="size-4/5"
        fallback={<span className="size-4/5" />}
      />
    ) : (
      [...name.trim()][0]?.toLocaleUpperCase()
    )}
  </span>
);
