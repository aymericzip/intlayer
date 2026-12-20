import type { PromoCodeAPI } from '@intlayer/backend-contract/stripe';
import {
  useDeletePromoCode,
  useGetPromoCodes,
  useUpdatePromoCode,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { SearchInput } from '@intlayer/design-system/input';
import { TicketPercent, Trash2 } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ADMIN_LIST_PARAMS, AdminDataTable } from '../AdminDataTable';
import { CreatePromoCodeModal } from './CreatePromoCodeModal';
import { PromoCodesAdminSkeleton } from './PromoCodesAdminSkeleton';

export const PromoCodesAdminPage: FC = () => {
  const formatDate = useDate();
  const content = useIntlayer('admin-promo-codes');

  const { params, setParam, setParams } =
    useSearchParamState(ADMIN_LIST_PARAMS);

  const [promoCodeToDelete, setPromoCodeToDelete] =
    useState<PromoCodeAPI | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useLocalizedNavigate();

  const {
    data: promoCodesData,
    isError,
    isPending,
    refetch,
  } = useGetPromoCodes({
    page: params.page,
    pageSize: params.pageSize,
    search: params.search || undefined,
  });
  const { mutate: deletePromoCode, isPending: isDeleting } =
    useDeletePromoCode();
  const { mutateAsync: updatePromoCode } = useUpdatePromoCode();

  const promoCodes = (promoCodesData?.data ?? []) as PromoCodeAPI[];

  const handleDelete = () => {
    if (!promoCodeToDelete) return;

    deletePromoCode(
      { id: promoCodeToDelete.id },
      { onSettled: () => setPromoCodeToDelete(null) }
    );
  };

  const handleToggleActive = async (row: PromoCodeAPI) => {
    await updatePromoCode({ id: row.id, active: !row.active });
  };

  const columns: DataTableColumnDef<PromoCodeAPI>[] = [
    {
      accessorKey: 'id',
      header: () => content.idCol.value,
      cell: ({ row }) => (
        <CopyToClipboard text={row.original.id} size={10}>
          <span className="font-mono text-sm">
            ...{row.original.id.slice(-5)}
          </span>
        </CopyToClipboard>
      ),
    },
    {
      accessorKey: 'code',
      header: () => content.codeCol.value,
      cell: ({ row }) => (
        <CopyToClipboard text={row.original.code} size={10}>
          <span className="font-mono text-base font-medium text-text">
            {row.original.code}
          </span>
        </CopyToClipboard>
      ),
    },
    {
      accessorKey: 'discountValue',
      header: () => content.discountCol.value,
      cell: ({ row }) => (
        <span className="text-sm font-semibold">
          {row.original.discountType === 'percentage'
            ? `${row.original.discountValue}%`
            : `$${row.original.discountValue.toFixed(2)}`}
        </span>
      ),
    },
    {
      accessorKey: 'affiliateId',
      header: () => content.affiliateCol.value,
      cell: ({ row }) => (
        <span className="font-mono text-sm text-neutral-500">
          {row.original.affiliateId
            ? `...${row.original.affiliateId.slice(-5)}`
            : '—'}
        </span>
      ),
    },
    {
      accessorKey: 'active',
      header: () => content.statusCol.value,
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className="cursor-pointer capitalize opacity-80"
          color={row.original.active ? 'success' : 'neutral'}
          onClick={(e) => {
            e.stopPropagation();
            handleToggleActive(row.original);
          }}
        >
          {row.original.active
            ? content.activeStatus.value
            : content.inactiveStatus.value}
        </Badge>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: () => content.createdCol.value,
      cell: ({ row }) => (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {row.original.createdAt ? formatDate(row.original.createdAt) : '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: () => content.actionsCol.value,
      cell: ({ row }) => (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            setPromoCodeToDelete(row.original);
          }}
          variant="hoverable"
          color="error"
          size="icon-md"
          Icon={Trash2}
          label={content.deleteAction.value}
        />
      ),
    },
  ];

  const table = useDataTable({
    data: promoCodes,
    columns,
    getRowId: (row) => String(row.id),
  });

  return (
    <div className="flex size-full flex-1 flex-col items-center p-4">
      <div className="flex size-full flex-1 flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            placeholder={content.searchPlaceholder.value}
            value={params.search}
            onChange={(event) =>
              setParams({ search: event.target.value, page: 1 })
            }
            className="max-w-md ps-10"
          />
          <Button
            label={content.createButtonLabel.value}
            onClick={() => setIsModalOpen(true)}
          >
            {content.createButton.value}
          </Button>
        </div>

        <AdminDataTable
          table={table}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          Icon={TicketPercent}
          emptyTitle={content.noPromoCodesYet}
          skeleton={<PromoCodesAdminSkeleton />}
          onReset={
            params.search ? () => setParams({ search: '', page: 1 }) : undefined
          }
          onRowClick={(row) =>
            navigate({
              to: '/admin/promo-code/$id',
              params: { id: row.original.id },
            })
          }
        />

        <ListPagination
          page={params.page}
          pageSize={params.pageSize}
          totalItems={promoCodesData?.total_items ?? 0}
          totalPages={promoCodesData?.total_pages ?? 1}
          onPageChange={(page) => setParam('page', page)}
          onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        />
      </div>

      <ConfirmModal
        isOpen={promoCodeToDelete !== null}
        onClose={() => setPromoCodeToDelete(null)}
        onConfirm={handleDelete}
        title={content.deleteAction}
        description={content.deleteConfirm}
        confirmLabel={content.deleteAction.value}
        isDestructive
        isLoading={isDeleting}
      >
        <code dir="ltr" className="text-sm font-semibold">
          {promoCodeToDelete?.code}
        </code>
      </ConfirmModal>

      <CreatePromoCodeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};
export default PromoCodesAdminPage;
