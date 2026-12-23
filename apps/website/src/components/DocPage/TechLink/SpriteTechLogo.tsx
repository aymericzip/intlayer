import { TechLogo, type TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import {
  getTechLogoSymbolId,
  useSpriteLogos,
} from '../FrameworkFilter/SpriteLogosContext';

type SpriteTechLogoProps = {
  name: TechLogoName;
  className?: string;
};

/**
 * Logo of a technology, drawn from the sprite of the navigation when it holds
 * that logo, and inlined otherwise. An article linking to dozens of guides
 * would repeat the same SVG paths for every card. Decorative: the title of the
 * card carries the meaning.
 */
export const SpriteTechLogo: FC<SpriteTechLogoProps> = ({
  name,
  className,
}) => {
  const spriteLogos = useSpriteLogos();

  if (!spriteLogos.has(name)) {
    return <TechLogo name={name} className={className} aria-hidden="true" />;
  }

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <use href={`#${getTechLogoSymbolId(name)}`} />
    </svg>
  );
};
