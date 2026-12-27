import {
  STAT_CLASS_NAME,
  STAT_STRIP_CLASS_NAME,
} from '@intlayer/design-system/studio';
import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';

/** Placeholder of a `StatStrip` of four figures. */
export const StatStripSkeleton: FC = () => (
  <div className={STAT_STRIP_CLASS_NAME}>
    {[1, 2, 3, 4].map((statIndex) => (
      <div key={statIndex} className={STAT_CLASS_NAME}>
        <Skeleton className="my-0.5 h-4 w-24 max-w-full" />
        <Skeleton className="h-7.5 w-20" />
        <Skeleton className="my-0.5 h-3 w-28 max-w-full" />
      </div>
    ))}
  </div>
);
