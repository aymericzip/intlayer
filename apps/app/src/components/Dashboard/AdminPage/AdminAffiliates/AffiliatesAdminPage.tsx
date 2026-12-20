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
import { Handshake } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { SendInvitationModal } from '#components/AffiliatePage/SendInvitationModal';
import { Link } from '#components/Link/Link';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { DataTableContainer } from '../../DictionaryListDashboard/DataTableElements';
import { ADMIN_LIST_PARAMS, AdminDataTable } from '../AdminDataTable';
import { AffiliatesAdminSkeleton } from './AffiliatesAdminSkeleton';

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
            <th className="px-4 py-3 text-start font-medium whitespace-nowrap text-neutral">
              {content.id}
            </th>
            <th className="px-4 py-3 text-start font-medium whitespace-nowrap text-neutral">
              {content.email}
            </th>
            <th className="px-4 py-3 text-start font-medium whitespace-nowrap text-neutral">
              {content.commission}
            </th>
            <th className="px-4 py-3 text-start font-medium whitespace-nowrap text-neutral">
              {content.status}
            </th>
            <th className="px-4 py-3 text-start font-medium whitespace-nowrap text-neutral">
              {content.created}
            </th>
          </tr>
        </thead>
        <tbody>
          {invitations.map((inv) => (
            <tr
              key={inv.id}
              className="rounded-xl border-b border-card whitespace-nowrap transition-colors"
            >
              <td className="px-4 py-3 whitespace-nowrap">
                <CopyToClipboard text={inv.id} size={10}>
                  <span className="font-mono text-sm">
                    ...{inv.id.slice(-5)}
                  </span>
                </CopyToClipboard>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="text-sm text-neutral/80">{inv.email}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="text-sm">
                  {inv.commissionRate}%{' '}
                  <span className="text-xs text-neutral/50">
                    ({inv.commissionType})
                  </span>
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <Badge variant="outline" className="opacity-80" color="neutral">
                  {content.invitationSent}
                </Badge>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className="text-sm text-neutral-500 dark:text-neutral-400">
                  {inv.createdAt ? formatDate(inv.createdAt) : '—'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </DataTableContainer>
    </div>
  );
};

export const AffiliatesAdminPage: FC = () => {
  const formatDate = useDate();
  const content = useIntlayer('affiliates-admin-page');

  const { params, setParam, setParams } =
    useSearchParamState(ADMIN_LIST_PARAMS);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useLocalizedNavigate();

  const {
    data: affiliatesData,
    isError,
    isPending,
    refetch,
  } = useGetAffiliates({
    page: params.page,
    pageSize: params.pageSize,
    ...(params.search ? { search: params.search as string } : {}),
  });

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
          className="capitalize opacity-80"
          color={STATUS_COLOR[row.original.status]}
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: 'commissionRate',
      header: () => content.commission,
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.commissionRate}%{' '}
          <span className="text-xs text-neutral/50">
            ({row.original.commissionType})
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

  const table = useDataTable({
    data: affiliates,
    columns,
    getRowId: (row) => String(row.id),
  });

  return (
    <div className="flex size-full flex-1 flex-col items-center p-4">
      <div className="flex size-full flex-1 flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            placeholder={content.searchByReferralCode.value}
            value={params.search}
            onChange={(event) =>
              setParams({ search: event.target.value, page: 1 })
            }
            className="max-w-md ps-10"
          />
          <Button
            label={content.clickToSendAnInvitation.value}
            onClick={() => setIsModalOpen(true)}
          >
            {content.sendInvitation}
          </Button>
        </div>

        <PendingInvitationsSection />

        <AdminDataTable
          table={table}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          Icon={Handshake}
          emptyTitle={content.noAffiliatesYet}
          skeleton={<AffiliatesAdminSkeleton />}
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

        <ListPagination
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
