import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const { flagModel } = vi.hoisted(() => ({
  flagModel: {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
}));

const { dictionaryModel, findTableVariantNames } = vi.hoisted(() => ({
  dictionaryModel: { distinct: vi.fn() },
  findTableVariantNames: vi.fn(),
}));

vi.mock('@schemas/flag.schema', () => ({ FlagModel: flagModel }));
vi.mock('@schemas/dictionary.schema', () => ({
  DictionaryModel: dictionaryModel,
}));
vi.mock('@services/database/recordStore', () => ({ findTableVariantNames }));

const {
  addExperimentRule,
  createContentFlag,
  deleteFlag,
  removeExperimentRule,
  syncFlagDeclarations,
  updateFlagRules,
  updateFlagValue,
} = await import('./flag.service');

/** Stored flag fields a test sets. */
type StoredFlagFields = {
  key: string;
  type: 'boolean' | 'string';
  values?: string[];
  defaultValue: boolean | string;
  value: boolean | string;
  description?: string;
  rules?: unknown[];
  revision?: number;
};

/** A flag document: `set` merges fields, `save` resolves to itself. */
const createFlagDocument = (fields: StoredFlagFields) => {
  const document = {
    ...fields,
    isDeclared: true,
    set: vi.fn((update: object) => Object.assign(document, update)),
    save: vi.fn(async () => document),
    deleteOne: vi.fn(async () => ({})),
  };

  return document;
};

/** Mimics `Model.find(...)` awaited directly or through `.sort()`. */
const findResult = <Result>(result: Result) =>
  Object.assign(Promise.resolve(result), {
    sort: () => Promise.resolve(result),
  });

const scope = {
  organizationId: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
};
const userId = new Types.ObjectId();

beforeEach(() => {
  vi.resetAllMocks();
  flagModel.create.mockImplementation(async (data: object) => data);
  flagModel.updateMany.mockResolvedValue({});
});

describe('syncFlagDeclarations', () => {
  it('creates a new flag with its default value', async () => {
    flagModel.find.mockReturnValue(findResult([]));

    const { changedFlags } = await syncFlagDeclarations(
      scope,
      { layout: { type: 'string', values: ['grid', 'list'] } },
      userId
    );

    expect(flagModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'layout',
        type: 'string',
        values: ['grid', 'list'],
        defaultValue: 'grid',
        value: 'grid',
        isDeclared: true,
        projectId: scope.projectId,
        environmentId: null,
      })
    );
    expect(changedFlags).toHaveLength(1);
  });

  it('keeps the value of an existing flag while it stays valid', async () => {
    const storedFlag = createFlagDocument({
      key: 'layout',
      type: 'string',
      values: ['grid', 'list'],
      defaultValue: 'grid',
      value: 'list',
    });
    flagModel.find.mockReturnValue(findResult([storedFlag]));

    const { changedFlags } = await syncFlagDeclarations(
      scope,
      {
        layout: {
          type: 'string',
          values: ['grid', 'list', 'table'],
          description: 'Pricing layout',
        },
      },
      userId
    );

    expect(storedFlag.value).toBe('list');
    expect(storedFlag.values).toEqual(['grid', 'list', 'table']);
    expect(storedFlag.description).toBe('Pricing layout');
    expect(changedFlags).toEqual([]);
  });

  it('stores the content following each flag, and keeps it without contents', async () => {
    const boundFlag = createFlagDocument({
      key: 'copy',
      type: 'string',
      values: ['default', 'urgent'],
      defaultValue: 'default',
      value: 'default',
    });
    const unboundFlag = createFlagDocument({
      key: 'beta',
      type: 'boolean',
      defaultValue: false,
      value: false,
    });
    flagModel.find.mockReturnValue(findResult([boundFlag, unboundFlag]));

    const declarations = {
      copy: { type: 'string' as const, values: ['default', 'urgent'] },
      beta: { type: 'boolean' as const },
    };

    await syncFlagDeclarations(scope, declarations, userId, {
      copy: { dictionaries: ['cta'], tables: [] },
    });

    expect(boundFlag.set).toHaveBeenCalledWith(
      expect.objectContaining({
        content: { dictionaries: ['cta'], tables: [] },
      })
    );
    expect(unboundFlag.set).toHaveBeenCalledWith(
      expect.objectContaining({ content: { dictionaries: [], tables: [] } })
    );

    boundFlag.set.mockClear();
    await syncFlagDeclarations(scope, declarations, userId);

    expect(boundFlag.set).toHaveBeenCalledWith(
      expect.not.objectContaining({ content: expect.anything() })
    );
  });

  it('falls back to the default once the value is no longer allowed', async () => {
    const storedFlag = createFlagDocument({
      key: 'layout',
      type: 'string',
      values: ['grid', 'list'],
      defaultValue: 'grid',
      value: 'list',
    });
    flagModel.find.mockReturnValue(findResult([storedFlag]));

    const { changedFlags } = await syncFlagDeclarations(
      scope,
      { layout: { type: 'boolean', default: true } },
      userId
    );

    expect(storedFlag.value).toBe(true);
    expect(storedFlag.values).toBeUndefined();
    expect(changedFlags).toEqual([storedFlag]);
  });

  it('marks the flags missing from the configuration as no longer declared', async () => {
    flagModel.find.mockReturnValue(findResult([]));

    await syncFlagDeclarations(scope, { beta: { type: 'boolean' } }, userId);

    expect(flagModel.updateMany).toHaveBeenCalledWith(
      {
        projectId: scope.projectId,
        environmentId: null,
        key: { $nin: ['beta'] },
        kind: { $ne: 'content' },
        isDeclared: true,
      },
      { $set: { isDeclared: false } }
    );
  });
});

describe('updateFlagValue', () => {
  it('stores a valid value and its author', async () => {
    const storedFlag = createFlagDocument({
      key: 'beta',
      type: 'boolean',
      defaultValue: false,
      value: false,
    });
    flagModel.findOne.mockResolvedValue(storedFlag);

    await updateFlagValue(scope, 'beta', true, userId);

    expect(storedFlag.set).toHaveBeenCalledWith({
      value: true,
      updaterId: userId,
      revision: 1,
    });
    expect(storedFlag.save).toHaveBeenCalledOnce();
  });

  it('rejects a value outside of the declaration', async () => {
    flagModel.findOne.mockResolvedValue(
      createFlagDocument({
        key: 'layout',
        type: 'string',
        values: ['grid', 'list'],
        defaultValue: 'grid',
        value: 'grid',
      })
    );

    await expect(
      updateFlagValue(scope, 'layout', 'table', userId)
    ).rejects.toMatchObject({ errorKey: 'FLAG_VALUE_INVALID' });
    await expect(
      updateFlagValue(scope, 'layout', true, userId)
    ).rejects.toMatchObject({ errorKey: 'FLAG_VALUE_INVALID' });
  });

  it('answers FLAG_NOT_FOUND for an unknown key', async () => {
    flagModel.findOne.mockResolvedValue(null);

    await expect(
      updateFlagValue(scope, 'unknown', true, userId)
    ).rejects.toMatchObject({ errorKey: 'FLAG_NOT_FOUND' });
  });
});

describe('updateFlagRules', () => {
  it('keeps the experiment rules between the targets and the rollouts', async () => {
    const experimentRule = {
      id: 'rule-experiment',
      kind: 'experiment',
      experimentKey: 'copy-test',
    };
    const storedFlag = createFlagDocument({
      key: 'copy',
      type: 'string',
      values: ['default', 'urgent'],
      defaultValue: 'default',
      value: 'default',
      rules: [experimentRule],
      revision: 3,
    });
    flagModel.findOne.mockResolvedValue(storedFlag);

    await updateFlagRules(
      scope,
      'copy',
      [
        { kind: 'rollout', percentage: 10, value: 'urgent' },
        { kind: 'target', when: { locales: ['fr'] }, value: 'urgent' },
      ],
      userId
    );

    expect(
      storedFlag.rules?.map((rule) => (rule as { kind: string }).kind)
    ).toEqual(['target', 'experiment', 'rollout']);
    expect(storedFlag.rules?.[1]).toBe(experimentRule);
    expect(storedFlag.revision).toBe(4);
  });

  it('rejects a value the flag does not declare, or a percentage over 100', async () => {
    const storedFlag = () =>
      createFlagDocument({
        key: 'copy',
        type: 'string',
        values: ['default', 'urgent'],
        defaultValue: 'default',
        value: 'default',
      });

    flagModel.findOne.mockResolvedValue(storedFlag());
    await expect(
      updateFlagRules(
        scope,
        'copy',
        [{ kind: 'target', when: {}, value: 'other' }],
        userId
      )
    ).rejects.toMatchObject({ errorKey: 'FLAG_VALUE_INVALID' });

    flagModel.findOne.mockResolvedValue(storedFlag());
    await expect(
      updateFlagRules(
        scope,
        'copy',
        [{ kind: 'rollout', percentage: 120, value: 'urgent' }],
        userId
      )
    ).rejects.toMatchObject({ errorKey: 'FLAG_VALUE_INVALID' });
  });
});

describe('experiment rules', () => {
  const betaExperiment = {
    key: 'beta-test',
    arms: [
      { value: false, weight: 1, isControl: true },
      { value: true, weight: 1, isControl: false },
    ],
    allocation: 1,
  };

  const createBooleanFlag = (rules: unknown[]) =>
    createFlagDocument({
      key: 'beta',
      type: 'boolean',
      defaultValue: false,
      value: false,
      rules,
      revision: 0,
    });

  it('places the rule after the targets, once', async () => {
    const storedFlag = createBooleanFlag([
      { id: 'a', kind: 'target', when: {}, value: true },
      { id: 'b', kind: 'rollout', percentage: 5, value: true },
    ]);

    await addExperimentRule(storedFlag as never, betaExperiment);
    await addExperimentRule(storedFlag as never, betaExperiment);

    expect(
      storedFlag.rules?.map((rule) => (rule as { kind: string }).kind)
    ).toEqual(['target', 'experiment', 'rollout']);
    expect(storedFlag.save).toHaveBeenCalledOnce();
  });

  it('copies the arms (control first), allocation and audience', async () => {
    const storedFlag = createBooleanFlag([]);

    await addExperimentRule(storedFlag as never, {
      ...betaExperiment,
      arms: [
        { value: true, weight: 3, isControl: false },
        { value: false, weight: 1, isControl: true },
      ],
      allocation: 0.255,
      audience: { locales: ['fr'] },
    });

    expect(storedFlag.rules).toEqual([
      {
        id: expect.any(String),
        kind: 'experiment',
        experimentKey: 'beta-test',
        arms: [
          { value: false, weight: 1 },
          { value: true, weight: 3 },
        ],
        allocation: 25.5,
        when: { locales: ['fr'] },
      },
    ]);
  });

  it('refreshes the copy when the weights change', async () => {
    const storedFlag = createBooleanFlag([]);

    await addExperimentRule(storedFlag as never, betaExperiment);
    const [firstRule] = storedFlag.rules as { id: string }[];

    await addExperimentRule(storedFlag as never, {
      ...betaExperiment,
      arms: [
        { value: false, weight: 1, isControl: true },
        { value: true, weight: 4, isControl: false },
      ],
    });

    expect(storedFlag.rules).toEqual([
      expect.objectContaining({
        id: firstRule?.id,
        arms: [
          { value: false, weight: 1 },
          { value: true, weight: 4 },
        ],
      }),
    ]);
    expect(storedFlag.revision).toBe(2);
  });

  it('removes the rule and sets the winning value', async () => {
    const storedFlag = createBooleanFlag([
      { id: 'a', kind: 'experiment', experimentKey: 'beta-test' },
    ]);

    await removeExperimentRule(storedFlag as never, 'beta-test', true);

    expect(storedFlag.rules).toEqual([]);
    expect(storedFlag.value).toBe(true);
    expect(storedFlag.revision).toBe(1);
  });
});

describe('deleteFlag', () => {
  const createLayoutFlag = (rules: unknown[]) =>
    createFlagDocument({
      key: 'content.hero',
      type: 'string',
      values: ['default', 'bold'],
      defaultValue: 'default',
      value: 'default',
      rules,
    });

  it('deletes a flag without experiment', async () => {
    const flag = createLayoutFlag([]);
    flagModel.findOne.mockResolvedValue(flag);

    await deleteFlag(scope, 'content.hero');

    expect(flag.deleteOne).toHaveBeenCalledTimes(1);
  });

  it('keeps the flag of a running experiment', async () => {
    const flag = createLayoutFlag([
      { id: 'rule', kind: 'experiment', experimentKey: 'hero-test' },
    ]);
    flagModel.findOne.mockResolvedValue(flag);

    await expect(deleteFlag(scope, 'content.hero')).rejects.toMatchObject({
      errorKey: 'FLAG_IN_EXPERIMENT',
    });
    expect(flag.deleteOne).not.toHaveBeenCalled();
  });
});

describe('createContentFlag', () => {
  it('only reads the variants of its environment', async () => {
    const environmentId = new Types.ObjectId();

    flagModel.findOne.mockResolvedValue(null);
    dictionaryModel.distinct.mockResolvedValue(['urgent']);

    await createContentFlag(
      { ...scope, environmentId },
      { type: 'dictionary', name: 'hero' },
      userId
    );

    expect(dictionaryModel.distinct).toHaveBeenCalledWith(
      'variant',
      expect.objectContaining({ environmentId })
    );
  });

  it('creates a string flag whose values are default and the variants', async () => {
    flagModel.findOne.mockResolvedValue(null);
    dictionaryModel.distinct.mockResolvedValue(['urgent', 'default', 'calm']);

    await createContentFlag(
      scope,
      { type: 'dictionary', name: 'checkout-cta' },
      userId
    );

    expect(flagModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'content.checkout-cta',
        kind: 'content',
        type: 'string',
        values: ['default', 'calm', 'urgent'],
        value: 'default',
        content: { dictionaries: ['checkout-cta'], tables: [] },
      })
    );
  });

  it('reads the variants of a table', async () => {
    flagModel.findOne.mockResolvedValue(null);
    findTableVariantNames.mockResolvedValue(['summer']);

    await createContentFlag(scope, { type: 'table', name: 'product' }, userId);

    expect(flagModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'table.product',
        values: ['default', 'summer'],
        content: { dictionaries: [], tables: ['product'] },
      })
    );
  });

  it('refuses a target without variant, or already driven', async () => {
    flagModel.findOne.mockResolvedValue(null);
    dictionaryModel.distinct.mockResolvedValue([]);

    await expect(
      createContentFlag(scope, { type: 'dictionary', name: 'hero' }, userId)
    ).rejects.toMatchObject({ errorKey: 'FLAG_CONTENT_TARGET_INVALID' });

    flagModel.findOne.mockResolvedValue({ key: 'hero-copy' });

    await expect(
      createContentFlag(scope, { type: 'dictionary', name: 'hero' }, userId)
    ).rejects.toMatchObject({ errorKey: 'FLAG_CONTENT_TARGET_CONFLICT' });
  });
});
