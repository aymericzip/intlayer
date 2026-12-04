import type {
  DiscussionAPI,
  GetDiscussionsResult,
} from '@intlayer/backend-contract/ai';
import type { GetUsersResult, UserAPI } from '@intlayer/backend-contract/user';
import { useGetDiscussions, useGetUsers } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { useSearch } from '@intlayer/design-system/hooks';
import { SearchInput } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import {
  NumberItemsSelector,
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { getAppAdminUserRoute } from '@intlayer/design-system/routes';
import { Table } from '@intlayer/design-system/table';
import { cn } from '@intlayer/design-system/utils';
import { flexRender, type SortingState } from '@tanstack/react-table';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { DiscussionAdminDetail } from './DiscussionAdminDetail';
import { DiscussionsAdminSkeleton } from './DiscussionsAdminSkeleton';

type NavigationDirection = 'previous' | 'next';

export const DiscussionsAdminPageContent: FC = () => {
  type SortOrder = 'asc' | 'desc';

  const { params, setParam, setParams } = useSearchParamState({
    page: { type: 'number', fallbackValue: 1 },
    pageSize: { type: 'number', fallbackValue: 10 },
    search: { type: 'string', fallbackValue: undefined },
    sortBy: { type: 'string', fallbackValue: 'updatedAt' },
    sortOrder: { type: 'string', fallbackValue: 'desc' },
  });

  const { setSearch, search } = useSearch({});
  const formatDate = useDate();
  const [discussionId, setDiscussionId] = useState<string | undefined>(
    undefined
  );

  const discussionsQuery = useGetDiscussions({
    fetchAll: 'true',
    includeMessages: 'false',
    ...(search && { search }),
    page: params.page.toString(),
    pageSize: params.pageSize.toString(),
    ...(params.sortBy && { sortBy: params.sortBy }),
    ...(params.sortOrder && { sortOrder: params.sortOrder }),
    ...(params.search && { search: params.search }),
  });

  // users fetched after discussions are loaded

  const { data, error, isFetching } = discussionsQuery;
  const {
    tableHeaders,
    noData,
    errorMessages,
    searchPlaceholder,
    modalTitle,
    previousDiscussion,
    nextDiscussion,
  } = useIntlayer('discussion-admin-detail');

  const discussionsResponse = data as GetDiscussionsResult | undefined;
  const discussions = discussionsResponse?.data ?? [];

  const userIds: string[] = Array.from(
    new Set(
      discussions
        .map((d) => d.userId)
        .filter(Boolean)
        .map(String)
    )
  );

  const usersQuery = useGetUsers(
    { ids: userIds, fetchAll: 'true' },
    { enabled: userIds.length > 0 }
  );

  const usersResponse = usersQuery.data as GetUsersResult | undefined;
  const users = usersResponse?.data ?? [];

  const userIdToUser = new Map<string, UserAPI>();
  for (const user of users) userIdToUser.set(String(user.id), user);

  const totalPages: number = discussionsResponse?.total_pages ?? 1;
  const totalItems: number = discussionsResponse?.total_items ?? 0;
  const currentPage: number = params.page;
  const itemsPerPage: number = params.pageSize;

  /**
   * Set when navigating past the edge of the current page: once the target
   * page is loaded, the first (next) or last (previous) discussion is opened.
   */
  const [pendingNavigation, setPendingNavigation] = useState<
    { direction: NavigationDirection; page: number } | undefined
  >(undefined);

  const currentDiscussionIndex = discussions.findIndex(
    (discussion) => String(discussion.id) === discussionId
  );
  const isDiscussionInPage = currentDiscussionIndex !== -1;
  const currentDiscussion = discussions[currentDiscussionIndex];
  const hasPreviousDiscussion =
    isDiscussionInPage && (currentDiscussionIndex > 0 || currentPage > 1);
  const hasNextDiscussion =
    isDiscussionInPage &&
    (currentDiscussionIndex < discussions.length - 1 ||
      currentPage < totalPages);

  const navigateDiscussion = (direction: NavigationDirection) => {
    if (!isDiscussionInPage || pendingNavigation) return;

    const targetDiscussion =
      discussions[
        direction === 'next'
          ? currentDiscussionIndex + 1
          : currentDiscussionIndex - 1
      ];

    if (targetDiscussion) {
      setDiscussionId(String(targetDiscussion.id));
      return;
    }

    const targetPage = direction === 'next' ? currentPage + 1 : currentPage - 1;

    if (targetPage < 1 || targetPage > totalPages) return;

    setPendingNavigation({ direction, page: targetPage });
    setParam('page', targetPage);
  };

  // Open the edge discussion once the page targeted by a cross-page navigation is loaded
  if (
    pendingNavigation &&
    !isFetching &&
    discussionsResponse?.page === pendingNavigation.page
  ) {
    const targetDiscussion =
      pendingNavigation.direction === 'next'
        ? discussions[0]
        : discussions[discussions.length - 1];

    if (targetDiscussion) setDiscussionId(String(targetDiscussion.id));
    setPendingNavigation(undefined);
  }

  // Keyboard navigation (←/→) while the discussion modal is open
  useEffect(() => {
    if (!discussionId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target?.isContentEditable ||
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      ) {
        return;
      }

      const isRightToLeft =
        getComputedStyle(document.documentElement).direction === 'rtl';
      const isForwardKey =
        event.key === (isRightToLeft ? 'ArrowLeft' : 'ArrowRight');

      event.preventDefault();
      navigateDiscussion(isForwardKey ? 'next' : 'previous');
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const sorting: SortingState = params.sortBy
    ? [{ id: params.sortBy, desc: params.sortOrder === 'desc' }]
    : [];

  const columns: DataTableColumnDef<DiscussionAPI>[] = [
    {
      accessorKey: 'id',
      enableSorting: true,
      header: ({ column }) => (
        <div className="group flex items-center gap-2">
          {tableHeaders.id}
          <div
            className={cn(
              'opacity-0 transition-opacity duration-300 group-hover:opacity-100',
              column.getIsSorted() && 'opacity-100'
            )}
          >
            {column.getIsSorted() === 'asc' ? (
              <ChevronUp className="h-3 w-3" />
            ) : column.getIsSorted() === 'desc' ? (
              <ChevronDown className="h-3 w-3" />
            ) : null}
          </div>
        </div>
      ),
      cell: ({ row }) => {
        const discussion = row.original as DiscussionAPI;
        return (
          <div className="ms-3 font-mono text-sm">
            ...
            {String(discussion.id).slice(-5)}
          </div>
        );
      },
    },
    {
      accessorKey: 'numberOfMessages',
      enableSorting: true,
      header: ({ column }) => (
        <div className="group flex items-center gap-2">
          {tableHeaders.numberOfMessages.value}
          <div
            className={cn(
              'opacity-0 transition-opacity duration-300 group-hover:opacity-100',
              column.getIsSorted() && 'opacity-100'
            )}
          >
            {column.getIsSorted() === 'asc' ? (
              <ChevronUp className="h-3 w-3" />
            ) : column.getIsSorted() === 'desc' ? (
              <ChevronDown className="h-3 w-3" />
            ) : null}
          </div>
        </div>
      ),
      cell: ({ row }) => {
        const discussion = row.original as any;
        return (
          <div className="font-medium">{discussion.numberOfMessages ?? 0}</div>
        );
      },
    },
    {
      accessorKey: 'userName',
      enableSorting: true,
      header: ({ column }) => (
        <div className="group flex items-center gap-2">
          {tableHeaders.userName.value}
          <div
            className={cn(
              'opacity-0 transition-opacity duration-300 group-hover:opacity-100',
              column.getIsSorted() && 'opacity-100'
            )}
          >
            {column.getIsSorted() === 'asc' ? (
              <ChevronUp className="h-3 w-3" />
            ) : column.getIsSorted() === 'desc' ? (
              <ChevronDown className="h-3 w-3" />
            ) : null}
          </div>
        </div>
      ),
      cell: ({ row }) => {
        const discussion = row.original as DiscussionAPI;
        const user = userIdToUser.get(String(discussion.userId));
        return (
          <div className="flex items-center">
            <Avatar
              isLoggedIn={true}
              isLoading={usersQuery.isFetching}
              className="shrink-0"
              src={user?.image ?? undefined}
              fullname={user?.name ?? ''}
            />
            {user?.id && (
              <div className="ms-3">
                {user?.name ? (
                  <Link
                    to={getAppAdminUserRoute(user.id)}
                    label={user.name ?? '-'}
                    color="text"
                  >
                    <CopyToClipboard text={user.name} size={10}>
                      {user.name}
                    </CopyToClipboard>
                  </Link>
                ) : (
                  '-'
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      enableSorting: true,
      header: ({ column }) => (
        <div className="group flex items-center gap-2">
          {tableHeaders.createdAt.value}
          <div
            className={cn(
              'opacity-0 transition-opacity duration-300 group-hover:opacity-100',
              column.getIsSorted() && 'opacity-100'
            )}
          >
            {column.getIsSorted() === 'asc' ? (
              <ChevronUp className="h-3 w-3" />
            ) : column.getIsSorted() === 'desc' ? (
              <ChevronDown className="h-3 w-3" />
            ) : null}
          </div>
        </div>
      ),
      cell: ({ row }) => {
        const discussion = row.original as DiscussionAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {discussion.createdAt
              ? formatDate(discussion.createdAt, 'short')
              : noData.value}
          </div>
        );
      },
    },
    {
      accessorKey: 'updatedAt',
      enableSorting: true,
      header: ({ column }) => (
        <div className="group flex items-center gap-2">
          {tableHeaders.updatedAt}
          <div
            className={cn(
              'opacity-0 transition-opacity duration-300 group-hover:opacity-100',
              column.getIsSorted() && 'opacity-100'
            )}
          >
            {column.getIsSorted() === 'asc' ? (
              <ChevronUp className="h-3 w-3" />
            ) : column.getIsSorted() === 'desc' ? (
              <ChevronDown className="h-3 w-3" />
            ) : null}
          </div>
        </div>
      ),
      cell: ({ row }) => {
        const discussion = row.original as DiscussionAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {discussion.updatedAt
              ? formatDate(discussion.updatedAt, 'short')
              : noData.value}
          </div>
        );
      },
    },
  ];

  const table = useDataTable({
    data: discussions,
    columns,
    state: { sorting },
    manualSorting: true,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      if (next.length > 0) {
        const s = next[0];
        const field = s.id;
        const order: SortOrder = s.desc ? 'desc' : 'asc';
        setParams({ sortBy: field, sortOrder: order, page: 1 });
      } else {
        setParams({ sortBy: '', sortOrder: 'asc', page: 1 });
      }
    },
  });

  const handleSearch = (value: string) => {
    setSearch(value);
    setParams({ search: value, page: 1 });
  };

  // Keep the input's search value in sync with URL param
  useEffect(() => {
    setSearch((params.search as string) ?? '');
  }, [params.search, setSearch]);

  const handlePageChange = (page: number) => {
    setParam('page', page);
  };

  const handlePageSizeChange = (newPageSize: string) => {
    const size = parseInt(newPageSize, 10);
    setParams({ pageSize: size, page: 1 });
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="text-error">
          {errorMessages.loadingError}:{' '}
          {error instanceof Error ? error.message : String(error)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center p-4">
      <div className="flex size-full flex-col gap-4">
        <div className="mb-4 space-y-4">
          <SearchInput
            placeholder={searchPlaceholder.value}
            onChange={(e) => handleSearch(e.target.value)}
            className="max-w-md"
          />
        </div>

        {isFetching && discussions.length === 0 ? (
          <DiscussionsAdminSkeleton showToolBar={false} />
        ) : discussions.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-neutral-500 dark:text-neutral-400">
              {noData.value}
            </p>
          </div>
        ) : (
          <div className="h-full flex-1 space-y-4">
            <Table className="w-full border-separate border-spacing-0 overflow-scroll">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className={cn(
                          'px-4 py-3 font-medium whitespace-nowrap text-neutral',
                          header.id === 'numberOfMessages'
                            ? 'text-center'
                            : 'text-start',
                          header.column.getCanSort() &&
                            'cursor-pointer select-none hover:text-neutral-600'
                        )}
                        onClick={
                          header.column.getCanSort()
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => {
                  const visibleCells = row.getVisibleCells();
                  return (
                    <tr
                      key={row.id}
                      className="cursor-pointer rounded-xl border-b border-card whitespace-nowrap transition-colors hover:bg-card/30 focus-visible:ring-1 focus-visible:ring-card focus-visible:outline-none"
                      onClick={() => setDiscussionId(String(row.original.id))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setDiscussionId(String(row.original.id));
                        }
                      }}
                      tabIndex={0}
                      role="button"
                    >
                      {visibleCells.map((cell, cellIndex) => (
                        <td
                          key={cell.id}
                          className={cn(
                            'px-4 py-3 whitespace-nowrap',
                            cellIndex === 0 && 'first:rounded-s-2xl',
                            cellIndex === visibleCells.length - 1 &&
                              'last:rounded-e-2xl'
                          )}
                        >
                          <div
                            className={cn(
                              'flex items-center',
                              cell.column.id === 'numberOfMessages'
                                ? 'justify-center'
                                : 'justify-start'
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        )}
        <div className="flex w-full flex-row items-end justify-between gap-4 pt-8">
          <div className="flex flex-col gap-4">
            <ShowingResultsNumberItems
              currentPage={currentPage}
              pageSize={itemsPerPage}
              totalItems={totalItems}
            />
            <NumberItemsSelector
              value={itemsPerPage.toString()}
              onValueChange={handlePageSizeChange}
            />
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
      <Modal
        isOpen={!!discussionId}
        onClose={() => setDiscussionId(undefined)}
        title={
          <div className="flex items-center gap-2">
            <Button
              variant="hoverable"
              color="text"
              size="icon-md"
              Icon={ChevronLeft}
              label={previousDiscussion.value}
              disabled={!hasPreviousDiscussion || !!pendingNavigation}
              onClick={() => navigateDiscussion('previous')}
            />
            <Button
              variant="hoverable"
              color="text"
              size="icon-md"
              Icon={ChevronRight}
              label={nextDiscussion.value}
              disabled={!hasNextDiscussion || !!pendingNavigation}
              onClick={() => navigateDiscussion('next')}
            />
            <div className="flex flex-col">
              <span>
                {modalTitle({ discussionId: discussionId ?? '' }).value}
              </span>
              {currentDiscussion?.createdAt && (
                <time
                  dateTime={currentDiscussion.createdAt}
                  className="text-sm font-normal text-neutral"
                >
                  {formatDate(currentDiscussion.createdAt, 'long')}
                </time>
              )}
            </div>
          </div>
        }
        size="xl"
        hasCloseButton
        isScrollable
        border
        borderColor="neutral"
      >
        <DiscussionAdminDetail discussionId={discussionId} />
      </Modal>
    </div>
  );
};

export default DiscussionsAdminPageContent;
