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
  xl: 'size-16 rounded-2xl bg-background text-2xl',
} as const satisfies Record<
  NonNullable<EntityLogoProps['size']>,
  `size-${string}`
>;

/** Square tile identifying a project or an organization in a list. */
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
      'flex shrink-0 items-center justify-center bg-text/5 font-semibold text-text inset-ring inset-ring-text/10',
      TILE_CLASS_NAMES[size],
      className
    )}
  >
    {logo ? (
      <TechLogo
        name={logo}
        className="size-3/5"
        fallback={<span className="size-3/5" />}
      />
    ) : (
      [...name.trim()][0]?.toLocaleUpperCase()
    )}
  </span>
);
