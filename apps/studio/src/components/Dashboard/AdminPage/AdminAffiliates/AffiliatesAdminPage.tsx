import type {
  AffiliateAPI,
  AffiliateInvitationAPI,
} from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliateInvitations,
  useGetAffiliates,
  useStripeAPI,
} from '@intlayer/design-system/api';
import { Badge, type BadgeColor } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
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
import { Link } from '#components/Link/Link';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ADMIN_LIST_PARAMS } from '../AdminDataTable';
import { AdminListPage } from '../AdminListPage';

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

  const { params, setParams } = useSearchParamState(ADMIN_LIST_PARAMS);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const stripeAPI = useStripeAPI();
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
    <>
      <AdminListPage
        params={params}
        setParams={setParams}
        query={{ isPending, isError, refetch }}
        totalItems={affiliatesData?.total_items}
        totalPages={affiliatesData?.total_pages}
        fetchPage={(page, isFiltered) =>
          stripeAPI.getAffiliates({
            ...page,
            ...(isFiltered && params.search ? { search: params.search } : {}),
          })
        }
        searchPlaceholder={content.searchByReferralCode.value}
        columnLabels={{
          id: content.id,
          referralCode: content.code,
          status: content.status,
          commissionRate: content.commission,
          createdAt: content.created,
        }}
        requiredColumnId="referralCode"
        actions={
          <Button
            label={content.clickToSendAnInvitation.value}
            onClick={() => setIsModalOpen(true)}
          >
            {content.sendInvitation}
          </Button>
        }
        tableId={TABLE_ID}
        table={table}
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
      >
        <PendingInvitationsSection />
      </AdminListPage>

      <SendInvitationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};
