import {
  NumberItemsSelector,
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

type ListPaginationProps = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Left out when the page size is fixed. The list goes back to page 1. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Rows added to the first page, on top of the page size. */
  firstPageExtraItems?: number;
  className?: string;
};

/**
 * Footer of a paginated list: results shown on the left, page size and page
 * links on the right. Nothing is rendered for an empty list, which shows its
 * own message.
 */
export const ListPagination: FC<ListPaginationProps> = ({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  onPageSizeChange,
  firstPageExtraItems,
  className,
}) => {
  if (totalItems <= 0 && !firstPageExtraItems) return null;

  return (
    <div
      className={cn(
        'flex w-full flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-4 dark:border-neutral-700',
        className
      )}
    >
      <ShowingResultsNumberItems
        currentPage={page}
        pageSize={pageSize}
        totalItems={totalItems}
        firstPageExtraItems={firstPageExtraItems}
      />
      <div className="flex items-center gap-4">
        {onPageSizeChange && (
          <NumberItemsSelector
            value={pageSize.toString()}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          />
        )}
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          size="sm"
        />
      </div>
    </div>
  );
};
