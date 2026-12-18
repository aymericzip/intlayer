'use client';

import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';

export type ShowingResultsNumberItemsProps = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  /** Unpaginated local rows prepended to the first page, included in totalItems. */
  firstPageExtraItems?: number;
};

export const ShowingResultsNumberItems: FC<ShowingResultsNumberItemsProps> = ({
  currentPage,
  pageSize,
  totalItems,
  firstPageExtraItems = 0,
}) => {
  const { showingResults, oneResult } = useIntlayer('pagination');
  const number = useNumber();

  if (totalItems === 0) return null;

  // Guard against weird inputs
  const safePageSize = Math.max(1, pageSize);
  const extra = Math.max(0, Math.min(firstPageExtraItems, totalItems));
  const totalPages = Math.max(
    1,
    Math.ceil((totalItems - extra) / safePageSize)
  );
  const page = Math.min(Math.max(1, currentPage), totalPages);

  const start = page === 1 ? 1 : (page - 1) * safePageSize + extra + 1;
  const end = Math.min(page * safePageSize + extra, totalItems);

  return (
    <div className="text-sm text-neutral">
      {totalItems === 1
        ? oneResult
        : showingResults({
            start: number(start),
            end: number(end),
            total: number(totalItems),
          })}
    </div>
  );
};
