'use client';

import type {
  GetAssetByIdResult,
  GetAssetsResult,
} from '@intlayer/backend-contract/asset';
import type { Locale } from '@intlayer/types/allLocales';
import {
  type UseQueryOptions,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { useAssetAPI } from '../useIntlayerAPI';
import { useAuthEnable } from './utils';

/**
 * Query hook — returns the assets of the current session project, optionally
 * the ones matching a search.
 */
export const useGetAssets = (
  page?: number,
  pageSize?: number,
  options?: Partial<UseQueryOptions<GetAssetsResult>>,
  search?: string
) => {
  const assetAPI = useAssetAPI();
  const { enable } = useAuthEnable({ requireUser: true });

  return useQuery<GetAssetsResult>({
    queryKey: ['assets', page, pageSize, search],
    queryFn: () => assetAPI.getAssets(page, pageSize, {}, search),
    enabled: options?.enabled === false ? false : enable,
    ...options,
  });
};

/**
 * Query hook — returns a single asset by ID.
 */
export const useGetAssetById = (
  assetId: string,
  options?: Partial<UseQueryOptions<GetAssetByIdResult>>
) => {
  const assetAPI = useAssetAPI();
  const { enable } = useAuthEnable({ requireUser: true });

  return useQuery<GetAssetByIdResult>({
    queryKey: ['assets', assetId],
    queryFn: () => assetAPI.getAssetById(assetId),
    enabled: options?.enabled === false ? false : enable,
    ...options,
  });
};

/**
 * Mutation hook — uploads a new asset image.
 */
export const useUploadAsset = () => {
  const assetAPI = useAssetAPI();

  return useMutation({
    mutationKey: ['assets', 'upload'],
    mutationFn: ({
      file,
      alt,
      caption,
    }: {
      file: File;
      alt?: string;
      caption?: string;
    }) => assetAPI.uploadAsset(file, alt, caption),
    meta: {
      signal: 'asset_uploaded',
      invalidateQueries: [['assets']],
    },
  });
};

/**
 * Mutation hook — updates asset metadata (name, alt text, caption).
 */
export const useUpdateAsset = () => {
  const assetAPI = useAssetAPI();

  return useMutation({
    mutationKey: ['assets', 'update'],
    mutationFn: ({
      assetId,
      originalName,
      alt,
      caption,
    }: {
      assetId: string;
      originalName?: string;
      alt?: string;
      caption?: string;
    }) => assetAPI.updateAsset(assetId, { originalName, alt, caption }),
    meta: {
      invalidateQueries: [['assets']],
    },
  });
};

/**
 * Mutation hook — deletes an asset by ID.
 */
export const useDeleteAsset = () => {
  const assetAPI = useAssetAPI();

  return useMutation({
    mutationKey: ['assets'],
    mutationFn: (assetId: string) => assetAPI.deleteAsset(assetId),
    meta: {
      signal: 'asset_deleted',
      invalidateQueries: [['assets']],
    },
  });
};

/**
 * Mutation hook — sets the image an asset serves in a locale.
 */
export const useUploadAssetLocalizedFile = () => {
  const assetAPI = useAssetAPI();

  return useMutation({
    mutationKey: ['assets', 'localized-file', 'upload'],
    mutationFn: ({
      assetId,
      locale,
      file,
    }: {
      assetId: string;
      locale: Locale;
      file: File;
    }) => assetAPI.uploadAssetLocalizedFile(assetId, locale, file),
    meta: {
      signal: 'asset_localized',
      invalidateQueries: [['assets']],
    },
  });
};

/**
 * Mutation hook — removes the image an asset serves in a locale.
 */
export const useDeleteAssetLocalizedFile = () => {
  const assetAPI = useAssetAPI();

  return useMutation({
    mutationKey: ['assets', 'localized-file', 'delete'],
    mutationFn: ({ assetId, locale }: { assetId: string; locale: Locale }) =>
      assetAPI.deleteAssetLocalizedFile(assetId, locale),
    meta: {
      invalidateQueries: [['assets']],
    },
  });
};
