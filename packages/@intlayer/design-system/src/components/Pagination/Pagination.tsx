'use client';

import {
  ChevronLeft,
  ChevronRight,
  Ellipsis as MoreHorizontal,
} from '@components/Icons';
import { cn, cva, type VariantProps } from '@utils/cn';
import type { FC, HTMLAttributes } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';

export const paginationVariants = cva(
  'flex items-center justify-center gap-1',
  {
    variants: {
      size: {
        sm: 'gap-1',
        md: 'gap-2',
        lg: 'gap-3',
      },
      color: {
        text: 'background-text',
        neutral: 'background-neutral',
      },
      variant: {
        default: '',
        bordered: 'rounded-lg border border-border p-2',
        ghost: 'bg-transparent',
      },
    },
    order: ['size', 'color', 'variant'],
    defaultVariants: {
      size: 'md',
      variant: 'default',
    },
  }
);

export type PaginationSize = 'sm' | 'md' | 'lg';

export type PaginationVariant = 'default' | 'bordered' | 'ghost';

export type PaginationProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof paginationVariants> & {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    showFirstLast?: boolean;
    showPrevNext?: boolean;
    maxVisiblePages?: number;
    disabled?: boolean;
  };

const generatePageNumbers = (
  currentPage: number,
  totalPages: number,
  maxVisiblePages: number
): (number | 'ellipsis')[] => {
  if (totalPages <= maxVisiblePages) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [];
  const halfVisible = Math.floor(maxVisiblePages / 2);

  pages.push(1);

  if (currentPage <= halfVisible + 2) {
    for (let i = 2; i <= Math.min(maxVisiblePages - 1, totalPages - 1); i++) {
      pages.push(i);
    }
    if (totalPages > maxVisiblePages) {
      pages.push('ellipsis');
    }
    if (totalPages > 1) {
      pages.push(totalPages);
    }
  } else if (currentPage >= totalPages - halfVisible - 1) {
    if (totalPages > maxVisiblePages) {
      pages.push('ellipsis');
    }
    for (
      let i = Math.max(2, totalPages - maxVisiblePages + 2);
      i <= totalPages;
      i++
    ) {
      pages.push(i);
    }
  } else {
    pages.push('ellipsis');
    const start = currentPage - halfVisible;
    const end = currentPage + halfVisible;
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    pages.push('ellipsis');
    pages.push(totalPages);
  }

  return pages;
};

/** Same square for the page numbers and the arrows. */
const pageButtonSizeClassNames: Record<PaginationSize, string> = {
  sm: 'size-7 text-xs',
  md: 'size-8 text-sm',
  lg: 'size-10 text-base',
};

const PAGE_BUTTON_CLASS_NAME =
  'flex shrink-0 items-center justify-center p-0 tabular-nums [&_svg]:size-4';

export const Pagination: FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  showFirstLast = false,
  showPrevNext = true,
  maxVisiblePages = 5,
  disabled = false,
  size = 'md',
  variant = 'default',
  color = 'text',
  className,
  ...props
}) => {
  const { goToNextPage, goToPage, goToPreviousPage } =
    useIntlayer('pagination');

  const pageNumbers = generatePageNumbers(
    currentPage,
    totalPages,
    maxVisiblePages
  );

  const pageButtonClassName = cn(
    PAGE_BUTTON_CLASS_NAME,
    pageButtonSizeClassNames[size ?? 'md']
  );
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  if (totalPages <= 1) return null;

  const handlePageChange = (page: number) => {
    if (!disabled && page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  return (
    <div
      className={cn(paginationVariants({ size, variant }), className)}
      {...props}
    >
      {showPrevNext && (
        <Button
          variant="hoverable"
          size="custom"
          color="text"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={disabled || isFirstPage}
          label={goToPreviousPage.value}
          Icon={ChevronLeft}
          className={pageButtonClassName}
        />
      )}

      {pageNumbers.map((page, index) => {
        if (page === 'ellipsis') {
          return (
            <span
              key={index === 1 ? 'ellipsis-start' : 'ellipsis-end'}
              className={cn(pageButtonClassName, 'text-neutral')}
              aria-hidden
            >
              <MoreHorizontal className="size-4" />
            </span>
          );
        }

        const isActive = page === currentPage;

        return (
          <Button
            key={page}
            variant="hoverable"
            size="custom"
            color="text"
            onClick={() => handlePageChange(page)}
            disabled={disabled}
            label={goToPage({ page }).value}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              pageButtonClassName,
              isActive
                ? 'bg-text/10 hover:bg-text/10 aria-[current]:bg-text/10'
                : 'text-neutral hover:text-text'
            )}
          >
            {page}
          </Button>
        );
      })}

      {showPrevNext && (
        <Button
          variant="hoverable"
          size="custom"
          color="text"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={disabled || isLastPage}
          label={goToNextPage.value}
          Icon={ChevronRight}
          className={pageButtonClassName}
        />
      )}
    </div>
  );
};
