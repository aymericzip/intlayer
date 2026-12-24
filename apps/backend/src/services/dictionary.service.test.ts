import { afterEach, describe, expect, it, vi } from 'bun:test';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { Types } from 'mongoose';
import type { Dictionary } from '@/types/dictionary.types';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@services/project.service', () => ({
  findProjects: vi.fn(async () => []),
}));

const { getDictionariesByTags, updateDictionaryById } =
  await import('./dictionary.service');

const projectId = new Types.ObjectId();
const dictionaryId = new Types.ObjectId();

/** Mocks the aggregation that reads dictionaries. */
const mockAggregation = () =>
  vi
    .spyOn(DictionaryModel, 'aggregate')
    .mockResolvedValue([
      { _id: dictionaryId, key: 'home', projectIds: [projectId] },
    ] as never);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('updateDictionaryById', () => {
  it('never writes the operators and paths of a client body', async () => {
    mockAggregation();
    const updateOne = vi
      .spyOn(DictionaryModel, 'updateOne')
      .mockResolvedValue({ matchedCount: 1 } as never);

    await updateDictionaryById(dictionaryId, {
      title: 'Home',
      $set: { projectIds: [new Types.ObjectId()] },
      $unset: { environmentId: '' },
      'projectIds.0': new Types.ObjectId(),
    } as unknown as Partial<Dictionary>);

    expect(updateOne).toHaveBeenCalledExactlyOnceWith(
      { _id: dictionaryId },
      { $set: { title: 'Home' } }
    );
  });

  it('removes the clearable fields sent as null', async () => {
    mockAggregation();
    const updateOne = vi
      .spyOn(DictionaryModel, 'updateOne')
      .mockResolvedValue({ matchedCount: 1 } as never);

    await updateDictionaryById(dictionaryId, {
      title: 'Home',
      environmentId: null,
      variant: null,
      importMode: null,
    } as unknown as Partial<Dictionary>);

    expect(updateOne).toHaveBeenCalledExactlyOnceWith(
      { _id: dictionaryId },
      {
        $set: { title: 'Home', environmentId: null },
        $unset: { variant: '', importMode: '' },
      }
    );
  });
});

describe('getDictionariesByTags', () => {
  it('matches the project by ObjectId, as it is stored', async () => {
    const aggregate = mockAggregation();

    await getDictionariesByTags(['marketing'], String(projectId));

    expect(aggregate.mock.calls[0]?.[0]?.[0]).toEqual({
      $match: { tags: { $in: ['marketing'] }, projectIds: projectId },
    });
  });
});
