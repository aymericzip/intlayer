import { beforeEach, describe, expect, it, vi } from 'bun:test';

const { DictionaryModel, TagModel } = vi.hoisted(() => ({
  DictionaryModel: { distinct: vi.fn() },
  TagModel: { distinct: vi.fn() },
}));

vi.mock('@schemas/dictionary.schema', () => ({ DictionaryModel }));
vi.mock('@schemas/tag.schema', () => ({ TagModel }));
vi.mock('@utils/validation/validateTag', () => ({ validateTag: vi.fn() }));

const { findDictionaryTagKeys } = await import('./tag.service');

const scope = {
  organizationId: 'organization',
  projectId: 'project',
  environmentFilter: { environmentId: 'environment' },
};

beforeEach(() => {
  vi.clearAllMocks();
  DictionaryModel.distinct.mockResolvedValue(['page', 'blog', '', 'legal']);
  TagModel.distinct.mockResolvedValue(['legal']);
});

describe('findDictionaryTagKeys', () => {
  it('lists the tags of the environment that were never created', async () => {
    expect(await findDictionaryTagKeys(scope)).toEqual(['blog', 'page']);
    expect(DictionaryModel.distinct).toHaveBeenCalledWith('tags', {
      projectIds: 'project',
      environmentId: 'environment',
    });
    expect(TagModel.distinct).toHaveBeenCalledWith('key', {
      organizationId: 'organization',
      key: { $in: ['page', 'blog', 'legal'] },
    });
  });

  it('keeps the searched or requested keys', async () => {
    expect(await findDictionaryTagKeys(scope, { search: /BL/i })).toEqual([
      'blog',
    ]);
    expect(await findDictionaryTagKeys(scope, { keys: ['page'] })).toEqual([
      'page',
    ]);
  });

  it('skips the tag lookup when nothing matches', async () => {
    expect(await findDictionaryTagKeys(scope, { keys: ['other'] })).toEqual([]);
    expect(TagModel.distinct).not.toHaveBeenCalled();
  });
});
