import type {
  DiscussionAPI,
  GetDiscussionsResult,
} from '@intlayer/backend-contract/ai';
import type { GetUsersResult, UserAPI } from '@intlayer/backend-contract/user';
import {
  useAiAPI,
  useGetDiscussions,
  useGetUsers,
} from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { ChevronLeft, ChevronRight } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { getAppAdminUserRoute } from '@intlayer/design-system/routes';
import { keepPreviousData } from '@tanstack/react-query';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { Link } from '#components/Link/Link';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { getNextSort } from '#utils/getNextSort';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ADMIN_LIST_PARAMS } from '../AdminDataTable';
import { AdminListPage } from '../AdminListPage';
import { DiscussionAdminDetail } from './DiscussionAdminDetail';

/** Latest discussions first. */
const DISCUSSION_LIST_PARAMS = {
  ...ADMIN_LIST_PARAMS,
  sortBy: { type: 'string', fallbackValue: 'updatedAt' },
  sortOrder: { type: 'string', fallbackValue: 'desc' },
} as const;

type NavigationDirection = 'previous' | 'next';

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'admin-discussions';

export const DiscussionsAdminPageContent: FC = () => {
  const { params, setParam, setParams } = useSearchParamState(
    DISCUSSION_LIST_PARAMS
  );

  const formatDate = useDate();
  const [discussionId, setDiscussionId] = useState<string | undefined>(
    undefined
  );

  const aiAPI = useAiAPI();
  const discussionsScope = {
    fetchAll: 'true',
    includeMessages: 'false',
  } as const;
  const discussionsFilters = {
    ...(params.sortBy && { sortBy: params.sortBy }),
    ...(params.sortOrder && { sortOrder: params.sortOrder }),
    ...(params.search && { search: params.search }),
  };
  const discussionsQuery = useGetDiscussions(
    {
      ...discussionsScope,
      ...discussionsFilters,
      page: params.page.toString(),
      pageSize: params.pageSize.toString(),
    },
    { placeholderData: keepPreviousData }
  );

  // users fetched after discussions are loaded

  const { data, isError, isFetching, isPending, refetch } = discussionsQuery;
  const {
    tableHeaders,
    noData,
    noDiscussions,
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

  const pageCount = discussionsResponse?.total_pages ?? 1;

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
    isDiscussionInPage && (currentDiscussionIndex > 0 || params.page > 1);
  const hasNextDiscussion =
    isDiscussionInPage &&
    (currentDiscussionIndex < discussions.length - 1 ||
      params.page < pageCount);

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

    const targetPage = direction === 'next' ? params.page + 1 : params.page - 1;

    if (targetPage < 1 || targetPage > pageCount) return;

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

  const renderSortHeader = (columnId: string, label: string) => (
    <SortHeader
      columnId={columnId}
      label={label}
      sortBy={params.sortBy}
      sortOrder={params.sortOrder}
      onSort={(sortedColumnId) =>
        setParams({ ...getNextSort(params, sortedColumnId), page: 1 })
      }
    />
  );

  const columns: DataTableColumnDef<DiscussionAPI>[] = [
    {
      accessorKey: 'id',
      enableSorting: true,
      header: () => renderSortHeader('id', tableHeaders.id.value),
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
      header: () =>
        renderSortHeader(
          'numberOfMessages',
          tableHeaders.numberOfMessages.value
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
      header: () => renderSortHeader('userName', tableHeaders.userName.value),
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
      header: () => renderSortHeader('createdAt', tableHeaders.createdAt.value),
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
      header: () => renderSortHeader('updatedAt', tableHeaders.updatedAt.value),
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

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: discussions,
    columns,
    state: { columnVisibility },
    getRowId: (row) => String(row.id),
  });

  return (
    <>
      <AdminListPage
        params={params}
        setParams={setParams}
        query={{ isPending, isError, refetch }}
        totalItems={discussionsResponse?.total_items}
        totalPages={discussionsResponse?.total_pages}
        // The messages stay out of the file, as they are out of the list
        fetchPage={({ page, pageSize }, isFiltered) =>
          aiAPI.getDiscussions({
            ...discussionsScope,
            ...(isFiltered && discussionsFilters),
            page: page.toString(),
            pageSize: pageSize.toString(),
          })
        }
        searchPlaceholder={searchPlaceholder.value}
        columnLabels={{
          id: tableHeaders.id,
          numberOfMessages: tableHeaders.numberOfMessages,
          userName: tableHeaders.userName,
          createdAt: tableHeaders.createdAt,
          updatedAt: tableHeaders.updatedAt,
        }}
        requiredColumnId="id"
        tableId={TABLE_ID}
        table={table}
        glyph="message"
        emptyTitle={noDiscussions}
        onReset={
          params.search ? () => setParams({ search: '', page: 1 }) : undefined
        }
        onRowClick={(row) => setDiscussionId(String(row.original.id))}
      />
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
        isScrollable
      >
        <DiscussionAdminDetail discussionId={discussionId} />
      </Modal>
    </>
  );
};

export default DiscussionsAdminPageContent;
