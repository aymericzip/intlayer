import type { TechLogoName } from '@intlayer/design-system/tech-logo';
import { createContext, useContext } from 'react';

const SpriteLogosContext = createContext<ReadonlySet<TechLogoName>>(new Set());

/** Announces which logos the navigation renders as sprite symbols. */
export const SpriteLogosProvider = SpriteLogosContext.Provider;

/** Logos available as sprite symbols, empty outside of a documentation page. */
export const useSpriteLogos = (): ReadonlySet<TechLogoName> =>
  useContext(SpriteLogosContext);

/** DOM id of the sprite `<symbol>` holding a logo. */
export const getTechLogoSymbolId = (name: TechLogoName): string =>
  `framework-logo-${name}`;
