import type { AssetAPI } from '@intlayer/backend-contract/asset';
import {
  useAssetAPI,
  useDeleteAsset,
  useGetAssets,
  useUpdateAsset,
  useUploadAsset,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Upload } from '@intlayer/design-system/icons';
import { App_Dashboard_Assets_Path } from '@intlayer/design-system/routes';
import { EmptyState } from '@intlayer/design-system/studio';
import { keepPreviousData } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { useCallback, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ACCEPTED_ASSET_TYPES } from '#components/Assets/assetFile';
import { AssetColumnsMenu, AssetList } from '#components/Assets/AssetList';
import { AssetLocalesModal } from '#components/Assets/AssetLocalesModal';
import { AssetPreviewModal } from '#components/Assets/AssetPreviewModal';
import { useAssetLocales } from '#components/Assets/useAssetLocales';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { fetchAllPages } from '#components/DataTransfer/exportItems';
import { NoResults } from '#components/EmptyState/NoResults';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { PageError } from '#components/PageStates/PageStates';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { useViewMode } from '#hooks/useViewMode';

const searchParams = {
  page: { type: 'number', fallbackValue: 1 },
  pageSize: { type: 'number', fallbackValue: 20 },
  search: { type: 'string', fallbackValue: '' },
} as const;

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
    searchPlaceholder,
    noResults,
  } = useIntlayer('assets-dashboard-page');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [assetToLocalize, setAssetToLocalize] = useState<AssetAPI | null>(null);
  const [assetToPreview, setAssetToPreview] = useState<AssetAPI | null>(null);
  const { getLocales, canEditAssets } = useAssetLocales();
  const isProjectMultilingual = getLocales().length > 0;

  const { params, setParam, setParams } = useSearchParamState(searchParams);

  const {
    data: assetsResponse,
    isPending,
    isError,
    refetch,
  } = useGetAssets(
    params.page,
    params.pageSize,
    // Keeps the list in place while typing a search
    { placeholderData: keepPreviousData },
    params.search
  );
  const [viewMode, setViewMode] = useViewMode(
    'intlayer:view-mode:assets',
    'grid'
  );
  const assetAPI = useAssetAPI();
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
      onSuccess: () => setAssetToPreview(null),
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
    <DashboardContentLayout title={title} help="assets">
      <div className="flex size-full flex-1 flex-col gap-6 py-4 text-sm text-text/80">
        <ListToolbar
          search={{
            name: 'search',
            placeholder: searchPlaceholder.value,
            value: params.search,
            onChange: (event) =>
              setParams({ search: event.target.value, page: 1 }),
          }}
          // The cards always show the same details
          tools={viewMode === 'list' && <AssetColumnsMenu />}
          actions={
            <>
              <ExportButton
                fileName="assets"
                hasFilters={Boolean(params.search)}
                getItems={({ isFiltered, ...request }) =>
                  fetchAllPages(
                    (page, pageSize) =>
                      assetAPI.getAssets(
                        page,
                        pageSize,
                        {},
                        isFiltered ? params.search : undefined
                      ),
                    request
                  )
                }
              />
              <ViewModeToggle value={viewMode} onChange={setViewMode} />
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_ASSET_TYPES}
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                color="text"
                isExpanding
                onClick={() => fileInputRef.current?.click()}
                disabled={!canEditAssets}
                isLoading={uploadMutation.isPending}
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
            </>
          }
        />

        {isError ? (
          <PageError onRetry={() => refetch()} />
        ) : (
          <>
            <AssetList
              assets={assets}
              isPending={isPending}
              viewMode={viewMode}
              deletingAssetId={
                deleteMutation.isPending ? deleteMutation.variables : undefined
              }
              renamingAssetId={
                updateMutation.isPending
                  ? updateMutation.variables?.assetId
                  : undefined
              }
              onDelete={canEditAssets ? handleDeleteRequest : undefined}
              onRename={canEditAssets ? handleRename : undefined}
              onLocalize={setAssetToLocalize}
              onPreview={setAssetToPreview}
              emptyState={
                params.search ? (
                  <NoResults
                    title={noResults}
                    onReset={() => setParams({ search: '', page: 1 })}
                  />
                ) : (
                  <EmptyState
                    glyph="image"
                    title={emptyStateTitle}
                    description={emptyStateDescription}
                    className="flex-1"
                  />
                )
              }
            />
            <ListPagination
              page={params.page}
              pageSize={params.pageSize}
              totalItems={assetsResponse?.total_items ?? 0}
              totalPages={assetsResponse?.total_pages ?? 1}
              onPageChange={(page) => setParam('page', page)}
              onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
              className="px-4 md:px-10"
            />
          </>
        )}

        <AssetLocalesModal
          asset={assetToLocalize}
          onClose={() => setAssetToLocalize(null)}
          onAssetChange={setAssetToLocalize}
        />

        <AssetPreviewModal
          asset={assetToPreview}
          onClose={() => setAssetToPreview(null)}
          onAssetChange={setAssetToPreview}
          onDelete={canEditAssets ? handleDeleteRequest : undefined}
        />

        {/* After the preview, which can open it */}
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
      </div>
    </DashboardContentLayout>
  );
}
