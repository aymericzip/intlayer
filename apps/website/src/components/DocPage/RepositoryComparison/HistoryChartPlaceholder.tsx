import { Loader } from '@intlayer/design-system/loader';
import type { FC } from 'react';

/** Holds the height of the chart while its history loads. */
export const HistoryChartPlaceholder: FC<{ rowCount: number }> = ({
  rowCount,
}) => (
  <div
    aria-busy="true"
    className="flex items-center justify-center"
    style={{ minHeight: `max(27rem, ${rowCount * 2 + 8}rem)` }}
  >
    <Loader />
  </div>
);
