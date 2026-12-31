import type { ComponentProps, FC } from 'react';
import { ListPagination } from '#components/ListPagination/ListPagination';

type AdminListPaginationProps = Omit<
  ComponentProps<typeof ListPagination>,
  'className'
>;

/**
 * Pagination of an admin list, at the bottom of the page and always visible.
 * It spans the padding of the page, up to its edges.
 */
export const AdminListPagination: FC<AdminListPaginationProps> = (props) => (
  <ListPagination
    {...props}
    className="sticky bottom-0 z-10 -mx-4 mt-auto -mb-4 w-auto bg-background px-4 pb-4 md:-mx-10 md:px-10"
  />
);
