import { useDevice, useIsMounted } from '@intlayer/design-system/hooks';
import { GridPattern } from '@intlayer/design-system/pattern';
import { cn } from '@intlayer/design-system/utils';
import { type FC, lazy, type PropsWithChildren, Suspense } from 'react';

const GridDistortionPattern = lazy(() =>
  import('@intlayer/design-system/pattern').then((m) => ({
    default: m.GridDistortionPattern,
  }))
);

export const BackgroundLayout: FC<
  PropsWithChildren<{ className?: string }>
> = ({ children, className }) => {
  const isMounted = useIsMounted();
  const { isMobile } = useDevice();

  const showHeavyPattern = isMounted && !isMobile;

  return (
    <>
      <div className={cn('absolute inset-0 z-[-1] overflow-hidden', className)}>
        {showHeavyPattern ? (
          <Suspense
            fallback={<GridPattern width={70} height={70} radius={360} />}
          >
            <GridDistortionPattern
              width={70}
              height={70}
              radius={360}
              strength={0.12}
            />
          </Suspense>
        ) : (
          <GridPattern width={70} height={70} radius={360} />
        )}
      </div>
      {children}
    </>
  );
};
