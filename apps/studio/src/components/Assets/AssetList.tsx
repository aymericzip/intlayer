import type { AssetAPI } from '@intlayer/backend-contract/asset';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { DictionaryTable } from '#components/Dashboard/DictionaryListDashboard/DictionaryTable';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import type { ViewMode } from '#hooks/useViewMode';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import {
  AssetLanguagesButton,
  CopyAssetUrlButton,
  DeleteAssetButton,
} from './AssetButtons';
import { AssetCard, type AssetItemProps } from './AssetCard';
import { formatAssetFormat, formatAssetSize } from './assetFile';
import { AssetName } from './AssetName';
import { AssetThumbnail } from './AssetThumbnail';
import { getAssetPreviewUrl } from './assetUrl';

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'assets';

/** Images need less room than the text cards of the other lists. */
const ASSET_GRID_CLASS_NAME =
  'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-5';

type AssetListProps = Pick<
  AssetItemProps,
  'onDelete' | 'onRename' | 'onLocalize' | 'onPreview'
> & {
  assets: AssetAPI[];
  isPending: boolean;
  viewMode: ViewMode;
  /** Asset being deleted, if any. */
  deletingAssetId?: string;
  /** Asset being renamed, if any. */
  renamingAssetId?: string;
  /** Shown instead of an empty list. */
  emptyState: ReactNode;
};

/** Column picker of the asset table. */
export const AssetColumnsMenu: FC = () => {
  const { tableHeaders } = useIntlayer('assets-dashboard-page');
  const { title: languages } = useIntlayer('asset-locales-modal');

  return (
    <TableColumnsMenu
      tableId={TABLE_ID}
      labels={{
        preview: tableHeaders.preview,
        name: tableHeaders.name,
        format: tableHeaders.format,
        size: tableHeaders.size,
        languages,
        createdAt: tableHeaders.createdAt,
      }}
      requiredColumnId="name"
    />
  );
};

/** Assets of the project, as a table or as cards. */
export const AssetList: FC<AssetListProps> = ({
  assets,
  isPending,
  viewMode,
  deletingAssetId,
  renamingAssetId,
  emptyState,
  onDelete,
  onRename,
  onLocalize,
  onPreview,
}) => {
  const { tableHeaders, previewLabel } = useIntlayer('assets-dashboard-page');
  const { title: languagesLabel } = useIntlayer('asset-locales-modal');
  const formatDate = useDate();

  const columns: DataTableColumnDef<AssetAPI>[] = [
    {
      id: 'preview',
      header: tableHeaders.preview.value,
      cell: ({ row: { original: asset } }) => (
        <button
          type="button"
          aria-label={`${previewLabel.value} (${asset.originalName})`}
          title={previewLabel.value}
          onClick={() => onPreview(asset)}
          className="size-10 cursor-pointer overflow-hidden rounded-lg bg-neutral-50 focus-visible:ring-2 focus-visible:ring-text focus-visible:outline-none dark:bg-neutral-900"
        >
          <AssetThumbnail
            src={getAssetPreviewUrl(asset)}
            alt=""
            mimeType={asset.mimeType}
          />
        </button>
      ),
    },
    {
      id: 'name',
      header: tableHeaders.name.value,
      cell: ({ row: { original: asset } }) => (
        <div className="w-64">
          <AssetName
            asset={asset}
            isRenaming={asset.id === renamingAssetId}
            onRename={onRename}
          />
        </div>
      ),
    },
    {
      id: 'format',
      header: tableHeaders.format.value,
      cell: ({ row }) => (
        <span className="text-neutral">
          {formatAssetFormat(row.original.mimeType)}
        </span>
      ),
    },
    {
      id: 'size',
      header: tableHeaders.size.value,
      cell: ({ row }) => (
        <span className="text-neutral tabular-nums">
          {formatAssetSize(row.original.size)}
        </span>
      ),
    },
    {
      id: 'languages',
      header: languagesLabel.value,
      cell: ({ row }) => (
        <AssetLanguagesButton asset={row.original} onLocalize={onLocalize} />
      ),
    },
    {
      id: 'createdAt',
      header: tableHeaders.createdAt.value,
      cell: ({ row }) => (
        <span className="text-neutral">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: tableHeaders.actions.value,
      cell: ({ row: { original: asset } }) => (
        <div className="flex items-center gap-1">
          <CopyAssetUrlButton asset={asset} />
          <DeleteAssetButton
            asset={asset}
            isDeleting={asset.id === deletingAssetId}
            onDelete={onDelete}
          />
        </div>
      ),
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: assets,
    columns,
    state: { columnVisibility },
    getRowId: (asset) => asset.id,
  });

  return (
    <DictionaryTable
      tableId={TABLE_ID}
      table={table}
      isPending={isPending}
      emptyState={emptyState}
      viewMode={viewMode}
      gridClassName={ASSET_GRID_CLASS_NAME}
      renderCard={({ original: asset }) => (
        <AssetCard
          asset={asset}
          isDeleting={asset.id === deletingAssetId}
          isRenaming={asset.id === renamingAssetId}
          onDelete={onDelete}
          onRename={onRename}
          onLocalize={onLocalize}
          onPreview={onPreview}
        />
      )}
    />
  );
};
