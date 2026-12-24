import { GridPattern, SquarePattern } from '@intlayer/design-system/pattern';
import type { FC, PropsWithChildren } from 'react';

const GRID_SIZE = 70;

/** Divides the grid evenly, so that the squares line up with its lines. */
const SQUARE_CELL_SIZE = GRID_SIZE / 5;

/** Page shell of the authentication flows: brand pattern, centered content. */
export const AuthLayout: FC<PropsWithChildren> = ({ children }) => (
  <div className="relative isolate flex w-full flex-1 flex-col items-center justify-center overflow-x-clip px-4 py-12 md:py-20">
    <div className="absolute inset-0 -z-1 overflow-hidden">
      <GridPattern width={GRID_SIZE} height={GRID_SIZE} />
      <SquarePattern cellSize={SQUARE_CELL_SIZE} className="max-md:hidden" />
    </div>
    {children}
  </div>
);
