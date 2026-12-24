import type { AssetAPI } from '@intlayer/backend-contract/asset';
import {
  useDeleteAsset,
  useGetAssets,
  useUpdateAsset,
  useUploadAsset,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Input } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { App_Dashboard_Assets_Path } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { Languages, Maximize2, Pencil, Trash2, Upload } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  ACCEPTED_ASSET_TYPES,
  formatAssetSize,
} from '#components/Assets/assetFile';
import { AssetLocalesModal } from '#components/Assets/AssetLocalesModal';
import { AssetPreviewModal } from '#components/Assets/AssetPreviewModal';
import { AssetThumbnail } from '#components/Assets/AssetThumbnail';
import { getAssetPreviewUrl } from '#components/Assets/assetUrl';
import { useAssetLocales } from '#components/Assets/useAssetLocales';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { PageError } from '#components/PageStates/PageStates';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';
import { useSearchParamState } from '#hooks/useSearchParamState';

const searchParams = {
  page: { type: 'number', fallbackValue: 1 },
  pageSize: { type: 'number', fallbackValue: 20 },
} as const;

const ASSET_GRID_CLASS_NAME =
  'mt-10 grid grid-cols-2 gap-4 px-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5';

export const Route = createFileRoute('/{-$locale}/_dashboard/assets')({
  staticData: { accessRule: 'project-required' },
  component: AssetsPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('assets-dashboard-page', locale) };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const { content } = loaderData;

    return {
      links: [
        {
          rel: 'canonical',
          href: getLocalizedUrl(App_Dashboard_Assets_Path, locale),
        },
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(App_Dashboard_Assets_Path, mapLocale),
        })),
        {
          rel: 'alternate',
          hrefLang: 'x-default',
          href: getLocalizedUrl(App_Dashboard_Assets_Path, defaultLocale),
        },
      ],
      meta: [
        { title: content.metadata.title },
        { name: 'description', content: content.metadata.description },
      ],
    };
  },
});

function AssetsPage() {
  const {
    title,
    uploadButton,
    deleteConfirm,
    deleteLabel,
    emptyStateTitle,
    emptyStateDescription,
    uploading,
  } = useIntlayer('assets-dashboard-page');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [assetToLocalize, setAssetToLocalize] = useState<AssetAPI | null>(null);
  const [assetToPreview, setAssetToPreview] = useState<AssetAPI | null>(null);
  const { getLocales } = useAssetLocales();
  const isProjectMultilingual = getLocales().length > 0;

  const { params, setParam, setParams } = useSearchParamState(searchParams);

  const {
    data: assetsResponse,
    isLoading,
    isError,
    refetch,
  } = useGetAssets(params.page, params.pageSize);
  const uploadMutation = useUploadAsset();
  const deleteMutation = useDeleteAsset();
  const updateMutation = useUpdateAsset();

  const assets: AssetAPI[] =
    (assetsResponse?.data as AssetAPI[] | null | undefined) ?? [];

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      uploadMutation.mutate(
        { file },
        {
          // Offers the images of the other languages right after the upload
          onSuccess: ({ data }) => {
            if (data && isProjectMultilingual) setAssetToLocalize(data);
          },
        }
      );
      event.target.value = '';
    },
    [uploadMutation, isProjectMultilingual]
  );

  const handleDeleteRequest = useCallback((assetId: string) => {
    setPendingDeleteId(assetId);
  }, []);

  const pendingDeleteName = assets.find(
    (asset) => String(asset.id) === pendingDeleteId
  )?.originalName;

  const handleDeleteConfirm = () => {
    if (!pendingDeleteId) return;

    deleteMutation.mutate(pendingDeleteId, {
      onSettled: () => setPendingDeleteId(null),
    });
  };

  const handleRename = useCallback(
    (assetId: string, originalName: string) => {
      updateMutation.mutate({ assetId, originalName });
    },
    [updateMutation]
  );

  return (
    <DashboardContentLayout title={title}>
      <div className="flex w-full flex-1 flex-col gap-6 p-6 md:p-10">
        {/* Upload bar */}
        <div className="flex items-center justify-between">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_ASSET_TYPES}
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            variant="default"
            size="md"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadMutation.isPending}
            label={
              uploadMutation.isPending
                ? String(uploading)
                : String(uploadButton)
            }
            Icon={Upload}
          >
            {uploadMutation.isPending
              ? String(uploading)
              : String(uploadButton)}
          </Button>
        </div>

        <ConfirmModal
          isOpen={pendingDeleteId !== null}
          onClose={() => setPendingDeleteId(null)}
          onConfirm={handleDeleteConfirm}
          title={deleteConfirm}
          confirmLabel={deleteLabel.value}
          isDestructive
          isLoading={deleteMutation.isPending}
        >
          {pendingDeleteName && (
            <p className="truncate text-sm text-neutral">{pendingDeleteName}</p>
          )}
        </ConfirmModal>

        <AssetLocalesModal
          asset={assetToLocalize}
          onClose={() => setAssetToLocalize(null)}
          onAssetChange={setAssetToLocalize}
        />

        <AssetPreviewModal
          asset={assetToPreview}
          onClose={() => setAssetToPreview(null)}
        />

        {/* Asset grid */}
        {isLoading ? (
          <SkeletonGroup className={ASSET_GRID_CLASS_NAME}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((assetIndex) => (
              <Container
                key={assetIndex}
                border
                borderColor="neutral"
                roundedSize="2xl"
                className="w-full overflow-hidden p-0.5"
              >
                <Skeleton className="h-36 rounded-xl" />
                <div className="flex flex-col gap-2 p-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </Container>
            ))}
          </SkeletonGroup>
        ) : isError ? (
          <PageError onRetry={() => refetch()} />
        ) : assets.length === 0 ? (
          <EmptyState
            glyph="image"
            title={emptyStateTitle}
            description={emptyStateDescription}
            className="flex-1"
          />
        ) : (
          <>
            <div className={ASSET_GRID_CLASS_NAME}>
              {assets.map((asset) => {
                const assetId = String(asset.id);
                return (
                  <AssetCard
                    key={assetId}
                    asset={asset}
                    isDeleting={
                      deleteMutation.isPending &&
                      deleteMutation.variables === assetId
                    }
                    isRenaming={
                      updateMutation.isPending &&
                      updateMutation.variables?.assetId === assetId
                    }
                    onDelete={handleDeleteRequest}
                    onRename={handleRename}
                    onLocalize={setAssetToLocalize}
                    onPreview={setAssetToPreview}
                  />
                );
              })}
            </div>

            <ListPagination
              page={params.page}
              pageSize={params.pageSize}
              totalItems={assetsResponse?.total_items ?? 0}
              totalPages={assetsResponse?.total_pages ?? 1}
              onPageChange={(page) => setParam('page', page)}
              onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
              className="mt-6"
            />
          </>
        )}
      </div>
    </DashboardContentLayout>
  );
}

type AssetCardProps = {
  asset: AssetAPI;
  isDeleting: boolean;
  isRenaming: boolean;
  onDelete: (assetId: string) => void;
  onRename: (assetId: string, originalName: string) => void;
  onLocalize: (asset: AssetAPI) => void;
  onPreview: (asset: AssetAPI) => void;
};

const AssetCard = ({
  asset,
  isDeleting,
  isRenaming,
  onDelete,
  onRename,
  onLocalize,
  onPreview,
}: AssetCardProps) => {
  const {
    previewLabel,
    renameLabel,
    deleteLabel,
    copyUrlDetails,
    renameDetails,
    languagesDetails,
    deleteDetails,
  } = useIntlayer('assets-dashboard-page');
  const { title: languagesLabel } = useIntlayer('asset-locales-modal');

  const assetId = String(asset.id);
  const localizedFilesCount = asset.localizedFiles?.length ?? 0;

  const [renameValue, setRenameValue] = useState(asset.originalName);
  const [isEditingName, setIsEditingName] = useState(false);

  const handleRenameSubmit = useCallback(() => {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== asset.originalName) {
      onRename(assetId, trimmed);
    }
    setIsEditingName(false);
  }, [renameValue, asset.originalName, onRename, assetId]);

  const handleRenameKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') handleRenameSubmit();
      if (event.key === 'Escape') {
        setRenameValue(asset.originalName);
        setIsEditingName(false);
      }
    },
    [handleRenameSubmit, asset.originalName]
  );

  return (
    <Container
      border
      borderColor="neutral"
      roundedSize="2xl"
      className="w-full overflow-hidden p-0.5 transition-shadow hover:shadow-md"
    >
      {/* Thumbnail */}
      <Container
        roundedSize="xl"
        transparency="none"
        className="relative flex h-36 items-center justify-center overflow-hidden bg-neutral-50 dark:bg-neutral-900"
      >
        <AssetThumbnail
          src={getAssetPreviewUrl(asset)}
          alt={asset.alt ?? asset.originalName}
          mimeType={asset.mimeType}
        />
        <PopoverHint
          hint={previewLabel}
          xAlign="end"
          className="absolute inset-e-1 top-1"
        >
          <Button
            variant="hoverable"
            color="custom"
            size="icon-md"
            Icon={Maximize2}
            label={previewLabel.value}
            // Fixed colors, as the image behind does not follow the theme.
            // Important, or the transparent background of the variant wins.
            className="bg-black/45! text-white backdrop-blur-sm hover:bg-black/65!"
            onClick={() => onPreview(asset)}
          />
        </PopoverHint>
      </Container>

      {/* Info */}
      <div className="flex flex-col gap-1 px-1 pt-2 pb-0">
        {isEditingName ? (
          <Input
            autoFocus
            value={renameValue}
            size="sm"
            variant="invisible"
            className="w-full truncate text-xs font-medium"
            onChange={(event) => setRenameValue(event.target.value)}
            onBlur={handleRenameSubmit}
            onKeyDown={handleRenameKeyDown}
          />
        ) : (
          <div className="flex items-center gap-1">
            <p
              className="min-w-0 truncate text-xs font-medium"
              title={asset.originalName}
            >
              {isRenaming ? renameValue : asset.originalName}
            </p>
            <PopoverHint hint={renameDetails} className="shrink-0">
              <Button
                variant="hoverable"
                color="text"
                size="icon-md"
                Icon={Pencil}
                label={String(renameLabel)}
                isLoading={isRenaming}
                onClick={() => setIsEditingName(true)}
              />
            </PopoverHint>
          </div>
        )}
        <div className="dark:text-neutral-dark flex items-center justify-between text-xs text-neutral">
          {formatAssetSize(asset.size)}
          <PopoverHint hint={languagesDetails} xAlign="end">
            <Button
              variant="hoverable"
              color="text"
              size="icon-md"
              label={languagesLabel.value}
              onClick={() => onLocalize(asset)}
            >
              <span className="flex items-center gap-1 text-xs">
                {localizedFilesCount > 0 && localizedFilesCount + 1}
                <Languages className="size-4" aria-hidden />
              </span>
            </Button>
          </PopoverHint>
        </div>
      </div>
      <div className="flex items-center justify-between px-1 pb-1">
        <PopoverHint hint={copyUrlDetails}>
          <CopyButton
            content={asset.publicUrl}
            title={undefined}
            variant="hoverable"
            color="text"
            size="icon-md"
          />
        </PopoverHint>
        <PopoverHint hint={deleteDetails}>
          <Button
            variant="hoverable"
            color="error"
            size="icon-md"
            Icon={Trash2}
            label={String(deleteLabel)}
            isLoading={isDeleting}
            onClick={() => onDelete(assetId)}
          />
        </PopoverHint>
      </div>
    </Container>
  );
};
