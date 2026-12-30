import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const { experimentModel, dictionaryModel, flagService } = vi.hoisted(() => ({
  experimentModel: {
    find: vi.fn(),
    findOne: vi.fn(),
    exists: vi.fn(),
    countDocuments: vi.fn(),
    create: vi.fn(),
  },
  dictionaryModel: { find: vi.fn() },
  flagService: {
    getFlagByKey: vi.fn(),
    addExperimentRule: vi.fn(),
    removeExperimentRule: vi.fn(),
  },
}));

vi.mock('@schemas/experiment.schema', () => ({
  ExperimentModel: experimentModel,
}));
vi.mock('@schemas/dictionary.schema', () => ({
  DictionaryModel: dictionaryModel,
}));
vi.mock('@services/flag.service', async () => ({
  ...flagService,
  getStoredFlagDeclaration: (flag: {
    type: string;
    values?: string[];
    defaultValue: unknown;
  }) =>
    flag.type === 'boolean'
      ? { type: 'boolean', default: flag.defaultValue === true }
      : {
          type: 'string',
          values: flag.values ?? [],
          default: flag.defaultValue,
        },
}));

const {
  assertExperimentAllowance,
  createExperiment,
  deleteExperiment,
  getContentRevisions,
  getExperimentKeyFromName,
  transitionExperiment,
  updateExperiment,
} = await import('./experiment.service');

const scope = {
  organizationId: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
};
const userId = new Types.ObjectId();

const flag = {
  key: 'cta-copy',
  type: 'string',
  values: ['default', 'urgent'],
  defaultValue: 'default',
  content: { dictionaries: [], tables: [] },
};

const input = {
  name: 'CTA copy',
  flagKey: 'cta-copy',
  arms: [
    { value: 'default', weight: 1, isControl: true },
    { value: 'urgent', weight: 1, isControl: false },
  ],
  allocation: 1,
  goals: [
    {
      key: 'signup',
      kind: 'event' as const,
      metric: 'conversion' as const,
      isPrimary: true,
    },
  ],
  minimumDetectableEffect: 0.1,
};

/** An experiment document: `set` merges fields, `save` resolves to itself. */
const createExperimentDocument = (fields: Record<string, unknown>) => {
  const document: Record<string, unknown> = {
    key: 'cta-copy',
    ...input,
    history: [],
    ...fields,
    set: vi.fn((update: object) => Object.assign(document, update)),
    save: vi.fn(async () => document),
    deleteOne: vi.fn(async () => undefined),
  };

  return document;
};

beforeEach(() => {
  vi.resetAllMocks();
  flagService.getFlagByKey.mockResolvedValue(flag);
  flagService.addExperimentRule.mockImplementation(async (value) => value);
  flagService.removeExperimentRule.mockImplementation(async (value) => value);
  experimentModel.create.mockImplementation(async (data: object) => data);
  experimentModel.find.mockResolvedValue([]);
  dictionaryModel.find.mockResolvedValue([]);
});

describe('getContentRevisions', () => {
  it('only reads the dictionaries of its environment', async () => {
    const environmentId = new Types.ObjectId();

    await getContentRevisions(
      { ...scope, environmentId },
      { content: { dictionaries: ['hero'], tables: [] } }
    );

    expect(dictionaryModel.find).toHaveBeenCalledWith(
      expect.objectContaining({ environmentId }),
      expect.anything()
    );
  });
});

describe('getExperimentKeyFromName', () => {
  it('turns a name into a flag-safe key', () => {
    expect(getExperimentKeyFromName('Test du CTA — été')).toBe(
      'test-du-cta-ete'
    );
    expect(getExperimentKeyFromName('***')).toBe('experiment');
  });
});

describe('createExperiment', () => {
  it('creates a draft with a key derived from the name', async () => {
    experimentModel.find.mockResolvedValue([{ key: 'cta-copy' }]);

    await createExperiment(scope, input, userId);

    expect(experimentModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'cta-copy-2', status: 'draft' })
    );
  });

  it('rejects arms the flag does not declare, and a second control', async () => {
    await expect(
      createExperiment(
        scope,
        {
          ...input,
          arms: [
            { value: 'default', weight: 1, isControl: true },
            { value: 'calm', weight: 1, isControl: true },
          ],
        },
        userId
      )
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_INVALID' });
  });

  it('refuses a key already taken', async () => {
    experimentModel.exists.mockResolvedValue({ _id: 'x' });

    await expect(
      createExperiment(scope, { ...input, key: 'cta-copy' }, userId)
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_KEY_TAKEN' });
  });
});

describe('updateExperiment', () => {
  it('freezes the arms of a running experiment but lets the weights change', async () => {
    const experiment = createExperimentDocument({ status: 'running' });
    experimentModel.findOne.mockResolvedValue(experiment);

    await expect(
      updateExperiment(
        scope,
        'cta-copy',
        {
          arms: [
            { value: 'default', weight: 1, isControl: true },
            { value: 'urgent', weight: 1, isControl: false },
            { value: 'calm', weight: 1, isControl: false },
          ],
        },
        userId
      )
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_STATUS_INVALID' });

    await expect(
      updateExperiment(scope, 'cta-copy', { allocation: 0.5 }, userId)
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_STATUS_INVALID' });

    await updateExperiment(
      scope,
      'cta-copy',
      {
        arms: [
          { value: 'default', weight: 1, isControl: true },
          { value: 'urgent', weight: 3, isControl: false },
        ],
      },
      userId
    );

    expect(experiment.history).toEqual([
      expect.objectContaining({ kind: 'weights', from: '1,1', to: '1,3' }),
    ]);
    // The flag keeps a copy of the running weights
    expect(flagService.addExperimentRule).toHaveBeenCalledWith(
      expect.anything(),
      experiment
    );
  });

  it('only renames a completed experiment', async () => {
    experimentModel.findOne.mockResolvedValue(
      createExperimentDocument({ status: 'completed' })
    );

    await expect(
      updateExperiment(scope, 'cta-copy', { allocation: 1 }, userId)
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_STATUS_INVALID' });
  });
});

describe('transitionExperiment', () => {
  it('starts after the preflight and places the rule in the flag', async () => {
    const experiment = createExperimentDocument({ status: 'draft' });
    const assertReadyToStart = vi.fn(async () => undefined);
    experimentModel.findOne
      .mockResolvedValueOnce(experiment)
      .mockResolvedValueOnce(null);

    const { changedFlag } = await transitionExperiment(
      scope,
      'cta-copy',
      'start',
      userId,
      assertReadyToStart
    );

    expect(assertReadyToStart).toHaveBeenCalledWith(experiment);
    expect(flagService.addExperimentRule).toHaveBeenCalledWith(
      flag,
      expect.objectContaining({ key: 'cta-copy' })
    );
    expect(changedFlag).toBe(flag);
    expect(experiment.status).toBe('running');
    expect(experiment.startedAt).toBeInstanceOf(Date);
  });

  it('refuses a start while another experiment runs on the flag', async () => {
    experimentModel.findOne
      .mockResolvedValueOnce(createExperimentDocument({ status: 'draft' }))
      .mockResolvedValueOnce({ key: 'other-test' });

    await expect(
      transitionExperiment(scope, 'cta-copy', 'start', userId, vi.fn())
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_FLAG_BUSY' });
  });

  it('pauses by removing the rule, and refuses an invalid transition', async () => {
    const experiment = createExperimentDocument({ status: 'running' });
    experimentModel.findOne.mockResolvedValue(experiment);

    await transitionExperiment(scope, 'cta-copy', 'pause', userId, vi.fn());

    expect(flagService.removeExperimentRule).toHaveBeenCalledWith(
      flag,
      'cta-copy'
    );
    expect(experiment.status).toBe('paused');

    await expect(
      transitionExperiment(scope, 'cta-copy', 'archive', userId, vi.fn())
    ).rejects.toMatchObject({ errorKey: 'EXPERIMENT_STATUS_INVALID' });
  });
});

describe('deleteExperiment', () => {
  it('deletes a draft but never a running experiment', async () => {
    experimentModel.findOne.mockResolvedValue(
      createExperimentDocument({ status: 'running' })
    );

    await expect(deleteExperiment(scope, 'cta-copy')).rejects.toMatchObject({
      errorKey: 'EXPERIMENT_STATUS_INVALID',
    });

    const draft = createExperimentDocument({ status: 'draft' });
    experimentModel.findOne.mockResolvedValue(draft);

    await deleteExperiment(scope, 'cta-copy');

    expect(draft.deleteOne).toHaveBeenCalledOnce();
  });
});

describe('assertExperimentAllowance', () => {
  const createOrganization = (type: 'FREE' | 'ENTERPRISE') =>
    ({
      id: new Types.ObjectId(),
      plan: { type, status: 'active' },
    }) as Parameters<typeof assertExperimentAllowance>[0];

  beforeEach(() => {
    experimentModel.countDocuments.mockReset().mockResolvedValue(1);
  });

  it('refuses to run more tests than the plan allows', async () => {
    const organization = createOrganization('FREE');

    for (const transition of ['start', 'resume'] as const) {
      await expect(
        assertExperimentAllowance(organization, transition)
      ).rejects.toMatchObject({ errorKey: 'PLAN_EXPERIMENT_LIMIT_REACHED' });
    }

    await assertExperimentAllowance(organization, 'complete');
  });

  it('never counts the tests of an unlimited plan', async () => {
    await assertExperimentAllowance(createOrganization('ENTERPRISE'), 'start');

    expect(experimentModel.countDocuments).not.toHaveBeenCalled();
  });
});
