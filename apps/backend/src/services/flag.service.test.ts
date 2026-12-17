import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { flagModel } = vi.hoisted(() => ({
  flagModel: {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock('@schemas/flag.schema', () => ({ FlagModel: flagModel }));

const { syncFlagDeclarations, updateFlagValue } =
  await import('./flag.service');

/** Stored flag fields a test sets. */
type StoredFlagFields = {
  key: string;
  type: 'boolean' | 'string';
  values?: string[];
  defaultValue: boolean | string;
  value: boolean | string;
};

/** A flag document: `set` merges fields, `save` resolves to itself. */
const createFlagDocument = (fields: StoredFlagFields) => {
  const document = {
    ...fields,
    isDeclared: true,
    set: vi.fn((update: object) => Object.assign(document, update)),
    save: vi.fn(async () => document),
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
