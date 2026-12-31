import type {
  AffiliateAPI,
  AffiliateInvitationAPI,
} from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliateInvitations,
  useGetAffiliates,
} from '@intlayer/design-system/api';
import { Badge, type BadgeColor } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { SearchInput } from '@intlayer/design-system/input';
import { getAppAdminAffiliateRoute } from '@intlayer/design-system/routes';
import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
} from '@intlayer/design-system/studio';
import { keepPreviousData } from '@tanstack/react-query';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { SendInvitationModal } from '#components/AffiliatePage/SendInvitationModal';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { Link } from '#components/Link/Link';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ADMIN_LIST_PARAMS, AdminDataTable } from '../AdminDataTable';
import { AdminListPagination } from '../AdminListPagination';

const STATUS_COLOR: Record<AffiliateAPI['status'], BadgeColor> = {
  pending: 'neutral',
  suspended: 'error',
  onboarding: 'text',
  active: 'success',
};

const INVITATIONS_PARAMS = { page: 1, pageSize: 100 };

const PendingInvitationsSection: FC = () => {
  const formatDate = useDate();
  const content = useIntlayer('affiliates-admin-page');
  const { commissionTypes } = useIntlayer('affiliate-terms');
  const { data: invitationsData } =
    useGetAffiliateInvitations(INVITATIONS_PARAMS);
  const invitations = useMemo(
    () =>
      ((invitationsData?.data ?? []) as AffiliateInvitationAPI[]).filter(
        (inv) => inv.status === 'pending'
      ),
    [invitationsData?.data]
  );

  if (invitations.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-medium text-neutral">
        {content.pendingInvitations}
      </h2>
      <DataTableContainer>
        <thead>
          <tr>
            <DataTableHeaderCell>{content.id}</DataTableHeaderCell>
            <DataTableHeaderCell>{content.email}</DataTableHeaderCell>
            <DataTableHeaderCell>{content.commission}</DataTableHeaderCell>
            <DataTableHeaderCell>{content.status}</DataTableHeaderCell>
            <DataTableHeaderCell>{content.created}</DataTableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {invitations.map((inv) => (
            <DataTableStaticRow key={inv.id}>
              <DataTableCell>
                <CopyToClipboard text={inv.id} size={10}>
                  <span className="font-mono text-sm">
                    ...{inv.id.slice(-5)}
                  </span>
                </CopyToClipboard>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-neutral">{inv.email}</span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm">
                  {inv.commissionRate}%{' '}
                  <span className="text-xs text-neutral">
                    ({commissionTypes[inv.commissionType]})
                  </span>
                </span>
              </DataTableCell>
              <DataTableCell>
                <Badge variant="outline" className="opacity-80" color="neutral">
                  {content.invitationSent}
                </Badge>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-neutral-500 dark:text-neutral-400">
                  {inv.createdAt ? formatDate(inv.createdAt) : '—'}
                </span>
              </DataTableCell>
            </DataTableStaticRow>
          ))}
        </tbody>
      </DataTableContainer>
    </div>
  );
};

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'admin-affiliates';

export const AffiliatesAdminPage: FC = () => {
  const formatDate = useDate();
  const content = useIntlayer('affiliates-admin-page');
  const { statuses, commissionTypes } = useIntlayer('affiliate-terms');

  const { params, setParam, setParams } =
    useSearchParamState(ADMIN_LIST_PARAMS);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useLocalizedNavigate();

  const {
    data: affiliatesData,
    isError,
    isPending,
    refetch,
  } = useGetAffiliates(
    {
      page: params.page,
      pageSize: params.pageSize,
      ...(params.search ? { search: params.search as string } : {}),
    },
    { placeholderData: keepPreviousData }
  );

  const affiliates = (affiliatesData?.data ?? []) as AffiliateAPI[];

  const columns: DataTableColumnDef<AffiliateAPI>[] = [
    {
      accessorKey: 'id',
      header: () => content.id.value,
      cell: ({ row }) => (
        <CopyToClipboard text={row.original.id} size={10}>
          <span className="font-mono text-sm">
            ...{row.original.id.slice(-5)}
          </span>
        </CopyToClipboard>
      ),
    },
    {
      accessorKey: 'referralCode',
      header: () => content.code.value,
      cell: ({ row }) => (
        <CopyToClipboard text={row.original.referralCode} size={10}>
          <span className="font-mono font-medium">
            {row.original.referralCode}
          </span>
        </CopyToClipboard>
      ),
    },
    {
      accessorKey: 'status',
      header: () => content.status,
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className="opacity-80"
          color={STATUS_COLOR[row.original.status]}
        >
          {statuses[row.original.status]}
        </Badge>
      ),
    },
    {
      accessorKey: 'commissionRate',
      header: () => content.commission,
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.commissionRate}%{' '}
          <span className="text-xs text-neutral">
            ({commissionTypes[row.original.commissionType]})
          </span>
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: () => content.created.value,
      cell: ({ row }) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {row.original.createdAt ? formatDate(row.original.createdAt) : '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: () => content.actions,
      cell: ({ row }) => (
        <Link
          to={getAppAdminAffiliateRoute(row.original.id)}
          label={content.view.value}
          color="text"
        >
          {content.view}
        </Link>
      ),
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: affiliates,
    columns,
    state: { columnVisibility },
    getRowId: (row) => String(row.id),
  });

  return (
    <div className="flex size-full flex-1 flex-col items-center px-4 py-4 md:px-10">
      <div className="flex size-full flex-1 flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full items-center gap-2">
            <SearchInput
              placeholder={content.searchByReferralCode.value}
              value={params.search}
              onChange={(event) =>
                setParams({ search: event.target.value, page: 1 })
              }
              className="max-w-md"
            />
            <TableColumnsMenu
              tableId={TABLE_ID}
              labels={{
                id: content.id,
                referralCode: content.code,
                status: content.status,
                commissionRate: content.commission,
                createdAt: content.created,
              }}
              requiredColumnId="referralCode"
            />
          </div>
          <Button
            label={content.clickToSendAnInvitation.value}
            onClick={() => setIsModalOpen(true)}
          >
            {content.sendInvitation}
          </Button>
        </div>

        <PendingInvitationsSection />

        <AdminDataTable
          tableId={TABLE_ID}
          table={table}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          glyph="link"
          emptyTitle={content.noAffiliatesYet}
          onReset={
            params.search ? () => setParams({ search: '', page: 1 }) : undefined
          }
          onRowClick={(row) =>
            navigate({
              to: '/admin/affiliate/$id',
              params: { id: row.original.id },
            })
          }
        />

        <AdminListPagination
          page={params.page}
          pageSize={params.pageSize}
          totalItems={affiliatesData?.total_items ?? 0}
          totalPages={affiliatesData?.total_pages ?? 1}
          onPageChange={(page) => setParam('page', page)}
          onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        />
      </div>

      <SendInvitationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
