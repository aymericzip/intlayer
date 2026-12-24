import { afterEach, describe, expect, it, vi } from 'bun:test';
import { AssetModel } from '@schemas/asset.schema';
import { Types } from 'mongoose';
import type { AssetLocalizedFile } from '@/types/asset.types';
import {
  findAssets,
  getAssetById,
  removeAssetLocalizedFile,
  setAssetLocalizedFile,
} from './asset.service';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getAssetById', () => {
  it('returns a document serialized with the `id` of the API contract', async () => {
    const assetId = new Types.ObjectId();
    vi.spyOn(AssetModel.collection, 'findOne').mockResolvedValue({
      _id: assetId,
      originalName: 'logo.png',
    } as never);

    const asset = await getAssetById(
      String(assetId),
      String(new Types.ObjectId())
    );

    expect(JSON.parse(JSON.stringify(asset))).toEqual({
      id: String(assetId),
      originalName: 'logo.png',
    });
  });
});

describe('localized files of an asset', () => {
  const assetId = new Types.ObjectId();
  const projectId = new Types.ObjectId();
  const createLocalizedFile = (s3Key: string): AssetLocalizedFile => ({
    locale: 'fr',
    originalName: 'logo-fr.png',
    mimeType: 'image/png',
    size: 10,
    s3Key,
    publicUrl: `https://bucket.example.com/${s3Key}`,
    uploadedBy: new Types.ObjectId(),
    uploadedAt: new Date(),
  });
  const createStoredAsset = (localizedFiles?: AssetLocalizedFile[]) => ({
    _id: assetId,
    originalName: 'logo.png',
    ...(localizedFiles && { localizedFiles }),
  });

  it('adds the first file of a locale', async () => {
    const localizedFile = createLocalizedFile('assets/new.png');
    const findOneAndUpdate = vi
      .spyOn(AssetModel.collection, 'findOneAndUpdate')
      .mockResolvedValueOnce(null as never)
      .mockResolvedValueOnce(createStoredAsset([localizedFile]) as never);

    const { asset, replacedS3Key } = await setAssetLocalizedFile(
      String(assetId),
      String(projectId),
      localizedFile
    );

    expect(replacedS3Key).toBeUndefined();
    expect(findOneAndUpdate.mock.calls[1]?.[0]).toEqual({
      _id: assetId,
      projectId,
      'localizedFiles.locale': { $ne: 'fr' },
    });
    expect(findOneAndUpdate.mock.calls[1]?.[1]).toMatchObject({
      $push: { localizedFiles: { locale: 'fr', s3Key: 'assets/new.png' } },
    });
    expect(JSON.parse(JSON.stringify(asset)).localizedFiles).toEqual([
      JSON.parse(JSON.stringify(localizedFile)),
    ]);
  });

  it('replaces the file of a locale and returns the previous key', async () => {
    const localizedFile = createLocalizedFile('assets/new.png');
    const findOneAndUpdate = vi
      .spyOn(AssetModel.collection, 'findOneAndUpdate')
      .mockResolvedValue(
        createStoredAsset([createLocalizedFile('assets/old.png')]) as never
      );
    vi.spyOn(AssetModel.collection, 'findOne').mockResolvedValue(
      createStoredAsset([localizedFile]) as never
    );

    const { replacedS3Key } = await setAssetLocalizedFile(
      String(assetId),
      String(projectId),
      localizedFile
    );

    expect(replacedS3Key).toBe('assets/old.png');
    expect(findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(findOneAndUpdate.mock.calls[0]?.[1]).toMatchObject({
      $set: { 'localizedFiles.$': { s3Key: 'assets/new.png' } },
    });
  });

  it('refuses an unknown asset', async () => {
    vi.spyOn(AssetModel.collection, 'findOneAndUpdate').mockResolvedValue(
      null as never
    );

    await expect(
      setAssetLocalizedFile(
        String(assetId),
        String(projectId),
        createLocalizedFile('assets/new.png')
      )
    ).rejects.toThrow();
  });

  it('removes the file of a locale and returns its key', async () => {
    const findOneAndUpdate = vi
      .spyOn(AssetModel.collection, 'findOneAndUpdate')
      .mockResolvedValue(
        createStoredAsset([createLocalizedFile('assets/old.png')]) as never
      );
    vi.spyOn(AssetModel.collection, 'findOne').mockResolvedValue(
      createStoredAsset([]) as never
    );

    const { removedS3Key } = await removeAssetLocalizedFile(
      String(assetId),
      String(projectId),
      'fr'
    );

    expect(removedS3Key).toBe('assets/old.png');
    expect(findOneAndUpdate.mock.calls[0]?.[1]).toMatchObject({
      $pull: { localizedFiles: { locale: 'fr' } },
    });
  });
});

describe('findAssets', () => {
  it('searches the text literally, in the localized names too', async () => {
    const countDocuments = vi
      .spyOn(AssetModel, 'countDocuments')
      .mockResolvedValue(0 as never);
    vi.spyOn(AssetModel, 'find').mockReturnValue({
      sort: () => ({ skip: () => ({ limit: async () => [] }) }),
    } as never);

    await findAssets({ projectId: 'project', search: ' logo (1) ' });
    await findAssets({ projectId: 'project', search: ' ' });

    const [searchQuery] = countDocuments.mock.calls[0] ?? [];
    expect(searchQuery?.$or).toContainEqual({
      'localizedFiles.originalName': /logo \(1\)/i,
    });
    expect(countDocuments.mock.calls[1]?.[0]).toEqual({ projectId: 'project' });
  });
});
