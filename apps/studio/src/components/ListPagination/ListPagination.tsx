import {
  NumberItemsSelector,
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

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

type ListPaginationLayoutProps = {
  /** Results shown, on the left. */
  results: ReactNode;
  /** Page size and page links, on the right. */
  children: ReactNode;
  className?: string;
};

/** Layout of every list footer, also used by the lists paginated by cursor. */
export const ListPaginationLayout: FC<ListPaginationLayoutProps> = ({
  results,
  children,
  className,
}) => (
  <div
    className={cn(
      'flex w-full shrink-0 flex-wrap items-center justify-between gap-4 border-t border-neutral/20 pt-4',
      className
    )}
  >
    {results}
    <div className="flex items-center gap-4">{children}</div>
  </div>
);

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
    <ListPaginationLayout
      className={className}
      results={
        <ShowingResultsNumberItems
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems}
          firstPageExtraItems={firstPageExtraItems}
        />
      }
    >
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
      />
    </ListPaginationLayout>
  );
};
