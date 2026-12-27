import { Container } from '@intlayer/design-system/container';
import { ChevronRight } from '@intlayer/design-system/icons';
import type { FC, ReactNode } from 'react';
import { useNumber } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { PageError } from '#components/PageStates/PageStates';
import { SkeletonRows } from '#components/Skeleton';

/** Rows of a page of the members or projects of an admin record. */
export const ADMIN_ENTITY_PAGE_SIZE = 10;

export type AdminEntityListItem = {
  id: string;
  /** Admin page of the item. */
  href: string;
  name: string;
  description?: string;
  media: ReactNode;
  /** Mark at the end of the row, e.g. the role. */
  tag?: ReactNode;
};

type AdminEntityListProps = {
  title: ReactNode;
  emptyLabel: ReactNode;
  items: AdminEntityListItem[];
  totalItems: number;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  page: number;
  onPageChange: (page: number) => void;
};

/** Members or projects of an admin record, each linked to its admin page. */
export const AdminEntityList: FC<AdminEntityListProps> = ({
  title,
  emptyLabel,
  items,
  totalItems,
  isPending,
  isError,
  onRetry,
  page,
  onPageChange,
}) => {
  const formatNumber = useNumber();
  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / ADMIN_ENTITY_PAGE_SIZE)
  );

  return (
    <Container
      roundedSize="3xl"
      padding="md"
      border
      borderColor="neutral"
      className="gap-4"
    >
      <h3 className="flex items-baseline gap-2 text-base font-medium text-text">
        {title}
        <span className="text-sm font-normal text-neutral tabular-nums">
          {formatNumber(totalItems)}
        </span>
      </h3>

      {isError ? (
        <PageError size="sm" onRetry={onRetry} />
      ) : isPending ? (
        <SkeletonRows rowCount={3} />
      ) : items.length === 0 ? (
        <p className="text-sm text-neutral">{emptyLabel}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral/15">
          {items.map(({ id, href, name, description, media, tag }) => (
            <li key={id}>
              <Link
                to={href}
                label={name}
                color="text"
                variant="invisible-link"
                className="flex w-full items-center gap-3 py-3 transition-colors hover:bg-text/5"
              >
                {media}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {name}
                  </span>
                  {description && (
                    <span className="block truncate text-xs text-neutral">
                      {description}
                    </span>
                  )}
                </span>
                {tag}
                <span className="shrink-0 rtl-mirror-icons">
                  <ChevronRight aria-hidden className="size-4 text-neutral" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <ListPagination
          page={page}
          pageSize={ADMIN_ENTITY_PAGE_SIZE}
          totalItems={totalItems}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </Container>
  );
};
