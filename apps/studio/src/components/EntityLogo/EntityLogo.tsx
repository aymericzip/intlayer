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
  /** Tints the tile with a color derived from the name. */
  isColored?: boolean;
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

const TILE_COLOR_CLASS_NAMES = [
  'bg-blue-500/15 text-blue-700 inset-ring-blue-500/25 dark:text-blue-300',
  'bg-violet-500/15 text-violet-700 inset-ring-violet-500/25 dark:text-violet-300',
  'bg-pink-500/15 text-pink-700 inset-ring-pink-500/25 dark:text-pink-300',
  'bg-orange-500/15 text-orange-700 inset-ring-orange-500/25 dark:text-orange-300',
  'bg-amber-500/15 text-amber-700 inset-ring-amber-500/25 dark:text-amber-300',
  'bg-emerald-500/15 text-emerald-700 inset-ring-emerald-500/25 dark:text-emerald-300',
  'bg-cyan-500/15 text-cyan-700 inset-ring-cyan-500/25 dark:text-cyan-300',
] as const;

/** Color classes of a name: the same name always gets the same color. */
const getTileColorClassName = (name: string): string => {
  const hash = [...name].reduce(
    (total, character) => (total * 31 + (character.codePointAt(0) ?? 0)) >>> 0,
    0
  );

  return TILE_COLOR_CLASS_NAMES[hash % TILE_COLOR_CLASS_NAMES.length];
};

/** Square tile identifying a project or an organization in a list. */
export const EntityLogo: FC<EntityLogoProps> = ({
  name,
  logo,
  title,
  size = 'md',
  isColored = false,
  className,
}) => (
  <span
    aria-hidden
    title={title}
    className={cn(
      'flex shrink-0 items-center justify-center bg-text/5 font-semibold text-text inset-ring inset-ring-text/10',
      TILE_CLASS_NAMES[size],
      isColored && getTileColorClassName(name),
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
