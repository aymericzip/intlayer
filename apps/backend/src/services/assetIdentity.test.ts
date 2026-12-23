import { afterEach, describe, expect, it, vi } from 'bun:test';
import { AssetModel } from '@schemas/asset.schema';
import { Types } from 'mongoose';
import { getAssetById } from './asset.service';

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
