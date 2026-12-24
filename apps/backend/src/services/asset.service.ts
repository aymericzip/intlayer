import type { Locale } from '@intlayer/types/allLocales';
import { AssetModel } from '@schemas/asset.schema';
import { ProjectModel } from '@schemas/project.schema';
import { GenericError } from '@utils/errors';
import { createSearchPattern } from '@utils/filtersAndPagination/createSearchPattern';
import { Types } from 'mongoose';
import type {
  Asset,
  AssetDocument,
  AssetLocalizedFile,
} from '@/types/asset.types';

export type CreateAssetData = Pick<
  Asset,
  | 'projectId'
  | 'originalName'
  | 'mimeType'
  | 'size'
  | 's3Key'
  | 'publicUrl'
  | 'uploadedBy'
> &
  Partial<Pick<Asset, 'alt' | 'caption'>>;

export type FindAssetsFilters = {
  projectId: string;
  /** Text searched in the names, the alt text and the caption. */
  search?: string;
  page?: number;
  pageSize?: number;
};

/**
 * Creates a new asset record after the file has been uploaded to S3.
 */
export const createAsset = async (
  data: CreateAssetData
): Promise<AssetDocument> => {
  const asset = await AssetModel.create(data);
  return asset as unknown as AssetDocument;
};

/**
 * Returns paginated assets belonging to a project.
 */
export const findAssets = async (
  filters: FindAssetsFilters
): Promise<{
  data: AssetDocument[];
  totalItems: number;
  totalPages: number;
}> => {
  const { projectId, search, page = 1, pageSize = 20 } = filters;

  const searchPattern = search?.trim() && createSearchPattern(search.trim());
  const query = {
    projectId,
    ...(searchPattern && {
      $or: [
        { originalName: searchPattern },
        { 'localizedFiles.originalName': searchPattern },
        { alt: searchPattern },
        { caption: searchPattern },
      ],
    }),
  };
  const totalItems = await AssetModel.countDocuments(query);
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  const data = await AssetModel.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize);

  return {
    data: data as unknown as AssetDocument[],
    totalItems,
    totalPages,
  };
};

/**
 * Returns a single asset by ID, scoped to a project for safety.
 */
export const getAssetById = async (
  assetId: string,
  projectId: string
): Promise<AssetDocument> => {
  const asset = await AssetModel.findOne({
    _id: assetId,
    projectId,
  });

  if (!asset) {
    throw new GenericError('BLOG_ASSET_NOT_FOUND', { assetId });
  }

  return asset as unknown as AssetDocument;
};

export type UpdateAssetData = Partial<
  Pick<Asset, 'originalName' | 'alt' | 'caption'>
>;

/**
 * Updates mutable metadata fields (name, alt, caption) for an asset.
 */
export const updateAsset = async (
  assetId: string,
  projectId: string,
  data: UpdateAssetData
): Promise<AssetDocument> => {
  const asset = await AssetModel.findOneAndUpdate(
    { _id: assetId, projectId },
    { $set: data },
    { new: true }
  );

  if (!asset) {
    throw new GenericError('BLOG_ASSET_NOT_FOUND', { assetId });
  }

  return asset as unknown as AssetDocument;
};

/**
 * Files served in other locales from the URL of an asset.
 *
 * @param s3Key - Key of the default file of the asset.
 * @returns The localized files, empty when the key is not one of an asset.
 */
export const findLocalizedFilesByS3Key = async (
  s3Key: string
): Promise<Pick<AssetLocalizedFile, 'locale' | 's3Key'>[]> => {
  const asset = await AssetModel.findOne(
    { s3Key },
    { 'localizedFiles.locale': 1, 'localizedFiles.s3Key': 1 }
  ).lean();

  return asset?.localizedFiles ?? [];
};

/**
 * Sets the file an asset serves in a locale, replacing the previous one.
 *
 * @returns The updated asset, and the key of the replaced file to remove from
 * S3.
 */
export const setAssetLocalizedFile = async (
  assetId: string,
  projectId: string,
  localizedFile: AssetLocalizedFile
): Promise<{ asset: AssetDocument; replacedS3Key?: string }> => {
  const { locale } = localizedFile;

  const previousAsset = await AssetModel.findOneAndUpdate(
    { _id: assetId, projectId, 'localizedFiles.locale': locale },
    { $set: { 'localizedFiles.$': localizedFile } },
    { new: false }
  );

  if (previousAsset) {
    return {
      asset: await getAssetById(assetId, projectId),
      replacedS3Key: previousAsset.localizedFiles?.find(
        (file) => file.locale === locale
      )?.s3Key,
    };
  }

  const asset = await AssetModel.findOneAndUpdate(
    { _id: assetId, projectId, 'localizedFiles.locale': { $ne: locale } },
    { $push: { localizedFiles: localizedFile } },
    { new: true }
  );

  if (!asset) {
    throw new GenericError('BLOG_ASSET_NOT_FOUND', { assetId });
  }

  return { asset: asset as unknown as AssetDocument };
};

/**
 * Removes the file an asset serves in a locale: the default file is served
 * again.
 *
 * @returns The updated asset, and the key of the file to remove from S3.
 */
export const removeAssetLocalizedFile = async (
  assetId: string,
  projectId: string,
  locale: Locale
): Promise<{ asset: AssetDocument; removedS3Key?: string }> => {
  const previousAsset = await AssetModel.findOneAndUpdate(
    { _id: assetId, projectId },
    { $pull: { localizedFiles: { locale } } },
    { new: false }
  );

  if (!previousAsset) {
    throw new GenericError('BLOG_ASSET_NOT_FOUND', { assetId });
  }

  return {
    asset: await getAssetById(assetId, projectId),
    removedS3Key: previousAsset.localizedFiles?.find(
      (file) => file.locale === locale
    )?.s3Key,
  };
};

/**
 * Deletes an asset record from MongoDB. Its files must already be removed from
 * S3: their keys are lost with the record.
 */
export const deleteAsset = async (
  assetId: string,
  projectId: string
): Promise<void> => {
  const asset = await AssetModel.findOneAndDelete({
    _id: assetId,
    projectId,
  });

  if (!asset) {
    throw new GenericError('BLOG_ASSET_NOT_FOUND', { assetId });
  }
};

/** Total size, in bytes, of the assets of some projects, in every locale. */
const sumAssetsBytes = async (
  projectIds: Types.ObjectId[]
): Promise<number> => {
  const [total] = await AssetModel.aggregate<{ sizeBytes: number }>([
    { $match: { projectId: { $in: projectIds } } },
    {
      $group: {
        _id: null,
        sizeBytes: {
          $sum: { $add: ['$size', { $sum: '$localizedFiles.size' }] },
        },
      },
    },
  ]);

  return Math.max(total?.sizeBytes ?? 0, 0);
};

/**
 * Total size, in bytes, of the assets uploaded to the projects of an
 * organization.
 *
 * @param organizationId - Organization owning the projects.
 */
export const getOrganizationAssetsBytes = async (
  organizationId: Types.ObjectId | string
): Promise<number> => {
  const projects = await ProjectModel.find(
    { organizationId: new Types.ObjectId(String(organizationId)) },
    { _id: 1 }
  ).lean();

  if (projects.length === 0) return 0;

  return sumAssetsBytes(projects.map((project) => project._id));
};

/**
 * Total size, in bytes, of the assets uploaded to a project.
 *
 * @param projectId - Project owning the assets.
 */
export const getProjectAssetsBytes = (
  projectId: Types.ObjectId | string
): Promise<number> => sumAssetsBytes([new Types.ObjectId(String(projectId))]);
