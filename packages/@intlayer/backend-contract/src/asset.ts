import { ALL_LOCALES, type Locale } from '@intlayer/types/allLocales';
import { z } from 'zod/mini';
import {
  dateTimeSchema,
  objectIdSchema,
  paginationQueryShape,
  typedStringSchema,
} from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
} from './defineRoute';
import {
  type PaginatedResponse,
  paginatedResponseSchema,
  type ResponseData,
  responseDataSchema,
} from './responseData';

const knownLocales = new Set<unknown>(Object.values(ALL_LOCALES));

/** File an asset serves in one locale, from the same URL. */
export const assetLocalizedFileSchema = z.looseObject({
  locale: typedStringSchema<Locale>(),
  /** File name as provided by the uploader. */
  originalName: z.string(),
  mimeType: z.string(),
  /** File size in bytes. */
  size: z.number(),
  s3Key: z.string(),
  /** Direct URL of the file, whatever the locale of the visitor. */
  publicUrl: z.string(),
  uploadedBy: z.string(),
  uploadedAt: dateTimeSchema,
});

/** Image uploaded to a project (served from the CDN). */
export const assetSchema = z.looseObject({
  id: z.string(),
  projectId: z.string(),
  /** Original file name as provided by the uploader. */
  originalName: z.string(),
  /** MIME type (ex: `image/jpeg`). */
  mimeType: z.string(),
  /** File size in bytes. */
  size: z.number(),
  /** S3 object key. */
  s3Key: z.string(),
  /**
   * Public URL, shared by every locale: the file is picked from the `locale`
   * search param, then from the `INTLAYER_LOCALE` cookie.
   */
  publicUrl: z.string(),
  /** Files served in other locales than the default one. */
  localizedFiles: z.optional(z.array(assetLocalizedFileSchema)),
  alt: z.optional(z.string()),
  caption: z.optional(z.string()),
  uploadedBy: z.string(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

const assetIdParamsSchema = z.object({ assetId: objectIdSchema });
const assetLocaleParamsSchema = z.object({
  assetId: objectIdSchema,
  locale: z.custom<Locale>((value) => knownLocales.has(value)),
});
const assetResponseSchema = responseDataSchema(assetSchema);

/** REST contract of the `/api/assets` routes (scoped to the selected project). */
export const assetContract = defineRouteGroup({
  prefix: '/api/assets',
  tag: 'Asset',
  routes: {
    getAssets: defineRoute({
      method: 'GET',
      path: '/',
      summary: 'List the assets of the selected project',
      schemas: {
        querystring: z.object({
          ...paginationQueryShape,
          /** Text searched in the names, the alt text and the caption. */
          search: z.optional(z.string()),
        }),
        response: { 200: paginatedResponseSchema(assetSchema) },
      },
    }),
    getAssetById: defineRoute({
      method: 'GET',
      path: '/:assetId',
      summary: 'Get an asset',
      schemas: {
        params: assetIdParamsSchema,
        response: { 200: assetResponseSchema },
      },
    }),
    uploadAsset: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Upload an image (raw `image/*` body)',
      schemas: {
        response: { 200: assetResponseSchema },
      },
    }),
    updateAsset: defineRoute({
      method: 'PATCH',
      path: '/:assetId',
      summary: 'Update the metadata of an asset',
      schemas: {
        params: assetIdParamsSchema,
        body: z.object({
          originalName: z.optional(z.string()),
          alt: z.optional(z.string()),
          caption: z.optional(z.string()),
        }),
        response: { 200: assetResponseSchema },
      },
    }),
    deleteAsset: defineRoute({
      method: 'DELETE',
      path: '/:assetId',
      summary: 'Delete an asset (database and CDN)',
      schemas: {
        params: assetIdParamsSchema,
        response: { 200: responseDataSchema(z.null()) },
      },
    }),
    uploadAssetLocalizedFile: defineRoute({
      method: 'PUT',
      path: '/:assetId/locales/:locale',
      summary: 'Set the image served in a locale (raw `image/*` body)',
      description:
        'The URL of the asset does not change. Replaces the previous image of the locale.',
      schemas: {
        params: assetLocaleParamsSchema,
        response: { 200: assetResponseSchema },
      },
    }),
    deleteAssetLocalizedFile: defineRoute({
      method: 'DELETE',
      path: '/:assetId/locales/:locale',
      summary: 'Remove the image served in a locale',
      schemas: {
        params: assetLocaleParamsSchema,
        response: { 200: assetResponseSchema },
      },
    }),
  },
});

/** Route definitions of the `/api/assets` group, by name. */
export type AssetRoutes = (typeof assetContract)['routes'];

export type AssetAPI = z.output<typeof assetSchema>;
export type AssetLocalizedFileAPI = z.output<typeof assetLocalizedFileSchema>;
export type GetAssetsResult = PaginatedResponse<AssetAPI>;
export type GetAssetByIdResult = ResponseData<AssetAPI>;
export type UploadAssetResult = ResponseData<AssetAPI>;
export type UpdateAssetBody = RouteBodyInput<AssetRoutes['updateAsset']>;
export type UpdateAssetResult = ResponseData<AssetAPI>;
export type DeleteAssetResult = ResponseData<null>;
export type UploadAssetLocalizedFileResult = ResponseData<AssetAPI>;
export type DeleteAssetLocalizedFileResult = ResponseData<AssetAPI>;
