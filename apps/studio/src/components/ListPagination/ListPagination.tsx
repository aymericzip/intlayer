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
 * Footer of a paginated list: results shown, page size and page links.
 * Nothing is rendered for an empty list, which shows its own message.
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
        'flex w-full flex-wrap items-end justify-between gap-4',
        className
      )}
    >
      <div className="flex flex-col gap-4">
        <ShowingResultsNumberItems
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems}
          firstPageExtraItems={firstPageExtraItems}
        />
        {onPageSizeChange && (
          <NumberItemsSelector
            value={pageSize.toString()}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          />
        )}
      </div>
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
};
