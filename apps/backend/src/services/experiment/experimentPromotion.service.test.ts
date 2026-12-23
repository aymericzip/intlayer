import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const {
  dictionaryModel,
  dictionaryService,
  flagService,
  experimentService,
  runTableVariantAction,
} = vi.hoisted(() => ({
  dictionaryModel: { find: vi.fn(), deleteMany: vi.fn() },
  dictionaryService: {
    updateDictionaryById: vi.fn(),
    incrementVersion: vi.fn(),
  },
  flagService: { getFlagByKey: vi.fn(), removeExperimentRule: vi.fn() },
  experimentService: {
    createHistoryEntry: vi.fn(),
    getExperimentByKey: vi.fn(),
    recordExperimentPromotion: vi.fn(),
  },
  runTableVariantAction: vi.fn(),
}));

vi.mock('@schemas/dictionary.schema', () => ({
  DictionaryModel: dictionaryModel,
}));
vi.mock('@services/database/databaseRecord.service', () => ({
  runTableVariantAction,
}));
vi.mock('@services/dictionary.service', () => dictionaryService);
vi.mock('@services/flag.service', () => flagService);
vi.mock('./experiment.service', () => experimentService);

const { mergeVariantContent, promoteExperiment } =
  await import('./experimentPromotion.service');

const scope = {
  organizationId: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: new Types.ObjectId(),
};
const userId = new Types.ObjectId();

/** Stored dictionary with one version. */
const createDictionary = (
  id: string,
  content: unknown,
  qualifiers: { variant?: string; item?: number } = {}
) => ({
  id,
  key: 'cta',
  ...qualifiers,
  content: new Map([['v1', { content }]]),
});

/** Flag serving the winner `list`, over the dictionary `cta`. */
const createFlag = (fields: Record<string, unknown> = {}) => ({
  key: 'layout',
  kind: 'code',
  value: 'list',
  defaultValue: 'grid',
  content: { dictionaries: ['cta'], tables: [] as string[] },
  set: vi.fn(),
  save: vi.fn(),
  deleteOne: vi.fn(),
  ...fields,
});

/** Runs the `content` step. */
const promoteContent = (keepVariant?: boolean) =>
  promoteExperiment(
    scope,
    'layout-test',
    { step: 'content', keepVariant },
    userId,
    () => ({}) as never
  );

beforeEach(() => {
  vi.resetAllMocks();
  experimentService.getExperimentByKey.mockResolvedValue({
    key: 'layout-test',
    flagKey: 'layout',
    status: 'completed',
    winnerValue: 'list',
    arms: [{ value: 'grid' }, { value: 'list' }],
    promotion: { liveAt: new Date() },
  });
  experimentService.recordExperimentPromotion.mockImplementation(
    async (experiment) => experiment
  );
  dictionaryService.incrementVersion.mockReturnValue('v2');
  dictionaryService.updateDictionaryById.mockImplementation(async (id) => ({
    id,
  }));
});

describe('promoteExperiment, content step', () => {
  it('stays in the environment of the experiment', async () => {
    flagService.getFlagByKey.mockResolvedValue(createFlag());
    dictionaryModel.find.mockResolvedValue([
      createDictionary('default', { title: 'Grid' }),
      createDictionary('list', { title: 'List' }, { variant: 'list' }),
    ]);

    await promoteContent();

    expect(dictionaryModel.find).toHaveBeenCalledWith(
      expect.objectContaining({ environmentId: scope.environmentId })
    );
  });

  it('merges the winner, deletes the variant and leaves the flag on the winner', async () => {
    const flag = createFlag();

    flagService.getFlagByKey.mockResolvedValue(flag);
    dictionaryModel.find.mockResolvedValue([
      createDictionary('default', { title: 'Grid', label: 'Go' }),
      createDictionary('list', { title: 'List' }, { variant: 'list' }),
    ]);

    const result = await promoteContent();
    const [updatedId, update] =
      dictionaryService.updateDictionaryById.mock.calls[0] ?? [];

    expect(updatedId).toBe('default');
    expect(update.content.get('v2')).toEqual({
      content: { title: 'List', label: 'Go' },
    });
    expect(dictionaryModel.deleteMany).toHaveBeenCalledWith({
      _id: { $in: ['list'] },
    });
    expect(result.issues).toEqual([]);
    expect(flag.set).not.toHaveBeenCalled();
    expect(flag.value).toBe('list');
    expect(experimentService.recordExperimentPromotion).toHaveBeenCalled();
  });

  it('merges each collection item into its own default entry', async () => {
    flagService.getFlagByKey.mockResolvedValue(createFlag());
    dictionaryModel.find.mockResolvedValue([
      createDictionary('default-1', { title: 'A' }, { item: 1 }),
      createDictionary('default-2', { title: 'B' }, { item: 2 }),
      createDictionary('list-1', { title: 'A+' }, { variant: 'list', item: 1 }),
      createDictionary('list-2', { title: 'B+' }, { variant: 'list', item: 2 }),
    ]);

    await promoteContent();

    expect(
      dictionaryService.updateDictionaryById.mock.calls.map(([id, update]) => [
        id,
        update.content.get('v2').content.title,
      ])
    ).toEqual([
      ['default-1', 'A+'],
      ['default-2', 'B+'],
    ]);
  });

  it('reports a dictionary missing from the environment and completes nothing', async () => {
    const flag = createFlag({ kind: 'content' });

    flagService.getFlagByKey.mockResolvedValue(flag);
    dictionaryModel.find.mockResolvedValue([]);

    const result = await promoteContent();

    expect(result.issues).toEqual([
      { type: 'dictionary', name: 'cta', reason: 'DEFAULT_ENTRY_NOT_FOUND' },
    ]);
    expect(flag.deleteOne).not.toHaveBeenCalled();
    expect(experimentService.recordExperimentPromotion).not.toHaveBeenCalled();
  });

  it('keeps every variant when a record fails, so the step can run again', async () => {
    flagService.getFlagByKey.mockResolvedValue(
      createFlag({ content: { dictionaries: ['cta'], tables: ['post'] } })
    );
    // Already merged by a first attempt
    dictionaryModel.find.mockResolvedValue([
      createDictionary('default', { title: 'List' }),
      createDictionary('list', { title: 'List' }, { variant: 'list' }),
    ]);
    runTableVariantAction.mockResolvedValue({
      processed: 0,
      total: 1,
      failures: [{ recordId: 'record-1', reason: 'UNIQUE' }],
    });

    const result = await promoteContent();

    expect(result.issues).toEqual([
      { type: 'table', name: 'post', recordId: 'record-1', reason: 'UNIQUE' },
    ]);
    expect(
      runTableVariantAction.mock.calls.map(([, , , action]) => action)
    ).toEqual(['promote']);
    expect(dictionaryService.updateDictionaryById).not.toHaveBeenCalled();
    expect(dictionaryModel.deleteMany).not.toHaveBeenCalled();
    expect(experimentService.recordExperimentPromotion).not.toHaveBeenCalled();
  });

  it('keeps the variants of dictionaries and tables when asked', async () => {
    flagService.getFlagByKey.mockResolvedValue(
      createFlag({ content: { dictionaries: ['cta'], tables: ['post'] } })
    );
    dictionaryModel.find.mockResolvedValue([
      createDictionary('default', { title: 'Grid' }),
      createDictionary('list', { title: 'List' }, { variant: 'list' }),
    ]);
    runTableVariantAction.mockResolvedValue({
      processed: 1,
      total: 1,
      failures: [],
    });

    await promoteContent(true);

    expect(dictionaryModel.deleteMany).not.toHaveBeenCalled();
    expect(runTableVariantAction).toHaveBeenCalledWith(
      expect.anything(),
      'post',
      'list',
      'promote',
      { keepVariant: true }
    );
  });
});

describe('mergeVariantContent', () => {
  it('merges the overrides of the variant into the default content', () => {
    expect(
      mergeVariantContent(
        {
          title: {
            nodeType: 'translation',
            translation: { en: 'Hi', fr: 'Salut' },
          },
          label: 'Start',
        },
        { title: { translation: { en: 'Hurry' } } }
      )
    ).toEqual({
      title: {
        nodeType: 'translation',
        translation: { en: 'Hurry', fr: 'Salut' },
      },
      label: 'Start',
    });
  });

  it('replaces arrays and plain values', () => {
    expect(mergeVariantContent({ items: [1, 2] }, { items: [3] })).toEqual({
      items: [3],
    });
    expect(mergeVariantContent('a', undefined)).toBe('a');
  });
});
