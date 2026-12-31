import {
  SearchInput,
  type SearchInputProps,
} from '@intlayer/design-system/input';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

type ListToolbarProps = {
  /** Search field of the list. The placeholder also names it. */
  search?: Omit<SearchInputProps, 'placeholder'> & { placeholder: string };
  /** Filters and columns, next to the search. */
  tools?: ReactNode;
  /** Selection, view and creation, at the end of the row. */
  actions?: ReactNode;
  /** Disable it when the parent already has the side margins of the page. */
  hasSideMargins?: boolean;
};

/**
 * First row of every list: search, tools and actions. It owns the width of the
 * search field, so that it does not change from one page to another.
 */
export const ListToolbar: FC<ListToolbarProps> = ({
  search,
  tools,
  actions,
  hasSideMargins = true,
}) => (
  <div
    className={cn(
      'flex w-full shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3',
      hasSideMargins && 'px-4 md:px-10'
    )}
  >
    <div className="flex min-w-0 items-center gap-4 max-lg:contents lg:flex-1 lg:basis-80">
      {search && (
        <div className="w-full max-w-md max-lg:max-w-none">
          <SearchInput aria-label={search.placeholder} {...search} />
        </div>
      )}
      {tools && <div className="flex shrink-0 items-center gap-2">{tools}</div>}
    </div>
    {actions && (
      <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2 empty:hidden">
        {actions}
      </div>
    )}
  </div>
);
