import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const { findProjectsMock, aggregateAssetsMock } = vi.hoisted(() => ({
  findProjectsMock: vi.fn(),
  aggregateAssetsMock: vi.fn(),
}));

vi.mock('@schemas/project.schema', () => ({
  ProjectModel: {
    find: (...args: unknown[]) => ({ lean: () => findProjectsMock(...args) }),
  },
}));
vi.mock('@schemas/asset.schema', () => ({
  AssetModel: { aggregate: aggregateAssetsMock },
}));

const { getOrganizationAssetsBytes } = await import('./asset.service');

describe('getOrganizationAssetsBytes', () => {
  const organizationId = new Types.ObjectId();

  beforeEach(() => {
    findProjectsMock.mockReset();
    aggregateAssetsMock.mockReset();
  });

  it('sums the asset sizes of the organization projects', async () => {
    const projectId = new Types.ObjectId();
    findProjectsMock.mockResolvedValue([{ _id: projectId }]);
    aggregateAssetsMock.mockResolvedValue([{ sizeBytes: 1500 }]);

    await expect(getOrganizationAssetsBytes(organizationId)).resolves.toBe(
      1500
    );
    expect(aggregateAssetsMock.mock.calls[0]?.[0]?.[0]).toEqual({
      $match: { projectId: { $in: [projectId] } },
    });
  });

  it('returns 0 without projects or assets', async () => {
    findProjectsMock.mockResolvedValue([]);
    await expect(getOrganizationAssetsBytes(organizationId)).resolves.toBe(0);
    expect(aggregateAssetsMock).not.toHaveBeenCalled();

    findProjectsMock.mockResolvedValue([{ _id: new Types.ObjectId() }]);
    aggregateAssetsMock.mockResolvedValue([]);
    await expect(getOrganizationAssetsBytes(organizationId)).resolves.toBe(0);
  });
});
