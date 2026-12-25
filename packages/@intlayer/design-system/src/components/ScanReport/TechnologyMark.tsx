import type { DetectedTechnology } from '@intlayer/backend-contract/scan';
import { cn } from '@utils/cn';
import type { FC } from 'react';
import { Logo } from '../Logo';
import { TechLogo } from '../TechLogo';
import { getTechnologyLogo } from './technologyLogos';

const SIZE_CLASS_NAMES = {
  sm: {
    tile: 'size-8 rounded-lg text-sm supports-[corner-shape:squircle]:rounded-xl',
    brand: 'size-4',
    logo: 'size-4.5',
  },
  md: {
    tile: 'size-11 rounded-xl text-lg supports-[corner-shape:squircle]:rounded-2xl',
    brand: 'size-5',
    logo: 'size-6',
  },
} as const;

type TechnologyMarkProps = Pick<DetectedTechnology, 'id' | 'name'> & {
  size?: keyof typeof SIZE_CLASS_NAMES;
};

/** Tile with the logo of a detected technology, or else its first letter. */
export const TechnologyMark: FC<TechnologyMarkProps> = ({
  id,
  name,
  size = 'md',
}) => {
  const logo = getTechnologyLogo(id);
  const classNames = SIZE_CLASS_NAMES[size];

  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center border border-text/10 bg-text/4 font-medium text-text [corner-shape:squircle]',
        classNames.tile
      )}
    >
      {id.startsWith('intlayer') ? (
        <Logo className={classNames.brand} />
      ) : logo ? (
        <TechLogo
          name={logo}
          className={classNames.logo}
          fallback={<span className={classNames.logo} />}
        />
      ) : (
        name.replace(/^@/, '').charAt(0).toUpperCase()
      )}
    </span>
  );
};
