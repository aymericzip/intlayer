import { useDevice, useIsMounted } from '@intlayer/design-system/hooks';
import {
  GridPattern,
  type SquarePatternSide,
} from '@intlayer/design-system/pattern';
import { cn } from '@intlayer/design-system/utils';
import { type FC, lazy, type PropsWithChildren, Suspense } from 'react';

const SquarePattern = lazy(() =>
  import('@intlayer/design-system/pattern').then((module) => ({
    default: module.SquarePattern,
  }))
);

const GRID_SIZE = 70;

/** Divides the grid evenly, so that the squares line up with its lines. */
const SQUARE_CELL_SIZE = GRID_SIZE / 5;

type BackgroundLayoutProps = PropsWithChildren<{
  /** Side holding the squares, the other one stays blank for the text. */
  squaresSide?: SquarePatternSide;
  className?: string;
}>;

export const BackgroundLayout: FC<BackgroundLayoutProps> = ({
  children,
  squaresSide,
  className,
}) => {
  const isMounted = useIsMounted();
  const { isMobile } = useDevice();

  return (
    <>
      <div className={cn('absolute inset-0 z-[-1] overflow-hidden', className)}>
        <GridPattern width={GRID_SIZE} height={GRID_SIZE} />
        {isMounted && !isMobile && (
          <Suspense fallback={null}>
            <SquarePattern cellSize={SQUARE_CELL_SIZE} side={squaresSide} />
          </Suspense>
        )}
      </div>
      {children}
    </>
  );
};
