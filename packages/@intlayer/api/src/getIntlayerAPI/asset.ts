import type {
  AssetRoutes,
  assetContract,
  DeleteAssetLocalizedFileResult,
  DeleteAssetResult,
  GetAssetByIdResult,
  GetAssetsResult,
  UpdateAssetResult,
  UploadAssetLocalizedFileResult,
  UploadAssetResult,
} from '@intlayer/backend-contract/asset';
import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';
import { intlayerVersionHeaders } from '../intlayerVersion';

/** Prefix of the routes, checked against the backend contract. */
const assetGroup = {
  prefix: '/api/assets',
} as const satisfies Pick<typeof assetContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const assetEndpoints = {
  getAssets: { method: 'GET', path: '/' },
  getAssetById: { method: 'GET', path: '/:assetId' },
  uploadAsset: { method: 'POST', path: '/' },
  updateAsset: { method: 'PATCH', path: '/:assetId' },
  deleteAsset: { method: 'DELETE', path: '/:assetId' },
  uploadAssetLocalizedFile: {
    method: 'PUT',
    path: '/:assetId/locales/:locale',
  },
  deleteAssetLocalizedFile: {
    method: 'DELETE',
    path: '/:assetId/locales/:locale',
  },
} as const satisfies RouteEndpoints<AssetRoutes>;

export const getAssetAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /**
   * Retrieves all assets for the current session project, paginated.
   * @param page - Page number (1-based).
   * @param pageSize - Number of items per page.
   * @param search - Text searched in the names, the alt text and the caption.
   * @returns Paginated list of assets.
   */
  const getAssets = async (
    page?: number,
    pageSize?: number,
    otherOptions: FetcherOptions = {},
    search?: string
  ) =>
    await fetcher<GetAssetsResult>(
      buildRouteURL(backendURL, assetGroup, assetEndpoints.getAssets),
      authAPIOptions,
      otherOptions,
      {
        cache: 'no-store',
        params: {
          ...(page !== undefined && { page: String(page) }),
          ...(pageSize !== undefined && { pageSize: String(pageSize) }),
          ...(search && { search }),
        },
      }
    );

  /**
   * Retrieves a single asset by ID.
   * @param assetId - The asset document ID.
   * @returns The asset.
   */
  const getAssetById = async (
    assetId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetAssetByIdResult>(
      buildRouteURL(backendURL, assetGroup, assetEndpoints.getAssetById, {
        assetId: String(assetId),
      }),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /** Sends an image as a raw body, which `fetcher` cannot do. */
  const sendImage = async <Result>(
    url: string,
    method: 'POST' | 'PUT',
    file: File,
    headers: Record<string, string>,
    otherOptions: FetcherOptions
  ): Promise<Result> => {
    const authHeaders =
      (authAPIOptions.headers as Record<string, string> | undefined) ?? {};

    const response = await fetch(url, {
      method,
      credentials: 'include',
      headers: {
        ...intlayerVersionHeaders,
        ...authHeaders,
        'Content-Type': file.type || 'image/jpeg',
        // Encoded: a header only accepts Latin-1 characters
        'X-File-Name': encodeURIComponent(file.name),
        ...headers,
      },
      body: await file.arrayBuffer(),
      signal: otherOptions.signal as AbortSignal | undefined,
    });

    if (!response.ok) {
      const result = await response.json();
      throw new Error(JSON.stringify(result.error) ?? 'Asset upload failed');
    }

    return (await response.json()) as Result;
  };

  /**
   * Uploads a new asset image.
   * @param file - The image File object.
   * @param alt - Optional alt text.
   * @param caption - Optional caption.
   * @returns The created asset record with its public URL.
   */
  const uploadAsset = async (
    file: File,
    alt?: string,
    caption?: string,
    otherOptions: FetcherOptions = {}
  ) => {
    const headers: Record<string, string> = {};

    if (alt) headers['X-Alt-Text'] = alt;
    if (caption) headers['X-Caption'] = caption;

    return await sendImage<UploadAssetResult>(
      buildRouteURL(backendURL, assetGroup, assetEndpoints.uploadAsset),
      assetEndpoints.uploadAsset.method,
      file,
      headers,
      otherOptions
    );
  };

  /**
   * Updates mutable metadata (name, alt text, caption) of an asset.
   * @param assetId - The asset document ID.
   * @param data - Fields to update.
   * @returns The updated asset record.
   */
  const updateAsset = async (
    assetId: string,
    data: { originalName?: string; alt?: string; caption?: string },
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateAssetResult>(
      buildRouteURL(backendURL, assetGroup, assetEndpoints.updateAsset, {
        assetId: String(assetId),
      }),
      authAPIOptions,
      otherOptions,
      {
        method: assetEndpoints.updateAsset.method,
        body: data as unknown as Record<string, unknown>,
      }
    );

  /**
   * Deletes an asset by ID.
   * @param assetId - The asset document ID.
   * @returns Confirmation response.
   */
  const deleteAsset = async (
    assetId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteAssetResult>(
      buildRouteURL(backendURL, assetGroup, assetEndpoints.deleteAsset, {
        assetId: String(assetId),
      }),
      authAPIOptions,
      otherOptions,
      { method: assetEndpoints.deleteAsset.method }
    );

  /**
   * Sets the image an asset serves in a locale. The URL does not change.
   * @param assetId - The asset document ID.
   * @param locale - Locale the image is served for.
   * @param file - The image File object.
   * @returns The updated asset record.
   */
  const uploadAssetLocalizedFile = async (
    assetId: string,
    locale: Locale,
    file: File,
    otherOptions: FetcherOptions = {}
  ) =>
    await sendImage<UploadAssetLocalizedFileResult>(
      buildRouteURL(
        backendURL,
        assetGroup,
        assetEndpoints.uploadAssetLocalizedFile,
        { assetId, locale }
      ),
      assetEndpoints.uploadAssetLocalizedFile.method,
      file,
      {},
      otherOptions
    );

  /**
   * Removes the image an asset serves in a locale: the default one is served
   * again.
   * @param assetId - The asset document ID.
   * @param locale - Locale of the image.
   * @returns The updated asset record.
   */
  const deleteAssetLocalizedFile = async (
    assetId: string,
    locale: Locale,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteAssetLocalizedFileResult>(
      buildRouteURL(
        backendURL,
        assetGroup,
        assetEndpoints.deleteAssetLocalizedFile,
        { assetId, locale }
      ),
      authAPIOptions,
      otherOptions,
      { method: assetEndpoints.deleteAssetLocalizedFile.method }
    );

  return {
    getAssets,
    getAssetById,
    uploadAsset,
    updateAsset,
    deleteAsset,
    uploadAssetLocalizedFile,
    deleteAssetLocalizedFile,
  };
};

/**
 * Authenticated `asset` endpoint bound to an Intlayer Studio authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const assetEndpoint = createEndpoint(getAssetAPI);
