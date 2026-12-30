import { GenericError } from '@utils/errors';
import {
  computeEffectivePermission,
  getSessionRoles,
  type Permission,
} from '@utils/permissions';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@/types/session.types';
import type { ClientAction } from './sessionTools';

const {
  dictionaryService,
  flagService,
  experimentService,
  organizationService,
  projectService,
  tagService,
  userService,
  preflightExperiment,
  prepareRecordInsertion,
  insertPreparedRecords,
  sendFlagUpdate,
} = vi.hoisted(() => ({
  dictionaryService: {
    getDictionariesByKeys: vi.fn(),
    findDictionaries: vi.fn(),
    countDictionaries: vi.fn(),
    createDictionary: vi.fn(),
    updateDictionaryById: vi.fn(),
    deleteDictionaryById: vi.fn(),
    incrementVersion: vi.fn(),
  },
  flagService: {
    findFlags: vi.fn(),
    getFlagByKey: vi.fn(),
    getContentFlagKey: vi.fn(),
    createContentFlag: vi.fn(),
    updateFlagValue: vi.fn(),
    updateFlagRules: vi.fn(),
  },
  experimentService: {
    TRANSITIONS: { start: { from: ['draft'], to: 'running' } },
    findExperiments: vi.fn(),
    getExperimentByKey: vi.fn(),
    createExperiment: vi.fn(),
    updateExperiment: vi.fn(),
    transitionExperiment: vi.fn(),
    assertExperimentAllowance: vi.fn(),
  },
  organizationService: {
    findOrganizations: vi.fn(),
    countOrganizations: vi.fn(),
    updateOrganizationById: vi.fn(),
  },
  projectService: { findProjects: vi.fn(), updateProjectById: vi.fn() },
  tagService: {
    findTags: vi.fn(),
    countTags: vi.fn(),
    createTag: vi.fn(),
    updateTagById: vi.fn(),
    deleteTagById: vi.fn(),
  },
  userService: { getUserById: vi.fn(), updateUserById: vi.fn() },
  preflightExperiment: vi.fn(),
  prepareRecordInsertion: vi.fn(),
  insertPreparedRecords: vi.fn(),
  sendFlagUpdate: vi.fn(),
}));

vi.mock('@services/dictionary.service', () => dictionaryService);
vi.mock('@services/organization.service', () => organizationService);
vi.mock('@services/project.service', () => projectService);
vi.mock('@services/tag.service', () => tagService);
vi.mock('@services/user.service', () => userService);
vi.mock('@services/flag.service', () => flagService);
vi.mock('@services/experiment/experiment.service', () => experimentService);
vi.mock('@services/experiment/experimentPreflight.service', () => ({
  preflightExperiment,
  createLaunchGuard: () => async () => undefined,
}));
vi.mock('@services/experiment/experimentResults.service', () => ({
  getExperimentResults: vi.fn(),
}));
vi.mock('@services/database/databaseTable.service', () => ({
  createTableResolver: vi.fn(),
  getTableDocument: vi.fn(),
  listTableDocuments: vi.fn(),
}));
vi.mock('@services/database/databaseStorage.service', () => ({
  getStorageLimitBytes: vi.fn(),
}));
vi.mock('@services/database/recordStore', () => ({
  createRecordStore: vi.fn(),
}));
vi.mock('@controllers/databaseRecord.controller', () => ({
  prepareRecordInsertion,
}));
vi.mock('@controllers/eventListener.controller', () => ({ sendFlagUpdate }));
vi.mock('@intlayer/mcp/tools', () => ({ EXPERIMENT_FIELDS_GUIDE: '' }));

const { getChatSession, getDiscussionFilter, getDiscussionSession } =
  await import('./chatAccess');
const { applyApprovedChange, createSessionTools } =
  await import('./sessionTools');

const userId = new Types.ObjectId();
const otherUserId = new Types.ObjectId();
const organizationId = new Types.ObjectId();
const projectId = new Types.ObjectId();
const environmentId = new Types.ObjectId();

type Role = 'admin' | 'member' | 'reviewer';

/** Session of a project member, with the permissions its roles really give. */
const createSession = (role: Role, overrides: object = {}): Session => {
  const context = {
    authType: 'session',
    session: { id: 'session-id' },
    user: { id: userId, name: 'Ada', email: 'ada@example.com' },
    organization: {
      id: organizationId,
      name: 'Org',
      membersIds: [userId],
      adminsIds: [otherUserId],
    },
    project: {
      id: projectId,
      name: 'Project',
      organizationId,
      membersIds: role === 'reviewer' ? [] : [userId],
      adminsIds: role === 'admin' ? [userId] : [],
      viewersIds: role === 'reviewer' ? [userId] : [],
    },
    ...overrides,
  } as unknown as Session;
  const roles = getSessionRoles(context);

  return {
    roles,
    permissions: computeEffectivePermission(roles),
    ...context,
  };
};

const createDictionary = (fields: object = {}) => ({
  id: 'default-id',
  key: 'cta',
  projectIds: [projectId],
  environmentId: null,
  content: new Map([['v1', { content: { label: 'Buy' } }]]),
  ...fields,
});

let actions: ClientAction[];

const getOptions = (session: Session) => ({
  session,
  onAction: (action: ClientAction) => {
    actions.push(action);
  },
});

/** Runs a tool as the model does and parses its result. */
const callTool = async (session: Session, name: string, input: object = {}) =>
  JSON.parse(
    (await createSessionTools(getOptions(session))[name]!.execute!(
      input,
      {} as never
    )) as string
  );

const getApproval = () => {
  const action = actions.find(({ type }) => type === 'request_approval');

  return action?.type === 'request_approval' ? action.approval : undefined;
};

/** Runs a tool that writes, then approves the change as the dashboard does. */
const callApprovedTool = async (
  session: Session,
  name: string,
  input: object
) => {
  const proposal = await callTool(session, name, input);

  expect(proposal.status).toBe('awaiting_approval');
  const approval = getApproval()!;
  actions = [];

  return JSON.parse(await applyApprovedChange(getOptions(session), approval));
};

/** Actions refreshing the dashboard, then opening a page. */
const getPageActions = (path: string): ClientAction[] => [
  { type: 'invalidate_queries' },
  { type: 'navigate', path },
];

beforeEach(() => {
  vi.resetAllMocks();
  actions = [];
  dictionaryService.getDictionariesByKeys.mockResolvedValue([]);
  dictionaryService.createDictionary.mockImplementation(
    async (dictionary: object) => dictionary
  );
  dictionaryService.updateDictionaryById.mockImplementation(
    async (_id: string, fields: object) => ({ key: 'cta', ...fields })
  );
  dictionaryService.incrementVersion.mockReturnValue('v2');
  tagService.createTag.mockImplementation(async (tag: object) => tag);
});

describe('access of the chat', () => {
  it('refuses a session without access to its project', () => {
    const session = createSession('member');

    expect(getChatSession(session)).toBe(session);
    expect(getChatSession(null)).toBeNull();
    expect(
      getChatSession(
        createSession('member', {
          project: {
            ...session.project,
            organizationId: new Types.ObjectId(),
          },
        })
      )
    ).toBeNull();
  });

  it('keeps the demo account read-only', () => {
    const session = getChatSession(createSession('admin', { isDemo: true }))!;

    expect(session.permissions).toContain('dictionary:read');
    expect(
      session.permissions.every((permission) => permission.endsWith(':read'))
    ).toBe(true);
  });

  it('records the discussions of the demo account as signed out', () => {
    const discussionSession = getDiscussionSession(
      createSession('reviewer', { isDemo: true })
    );

    expect(discussionSession).toBeNull();
    expect(getDiscussionFilter('discussion', discussionSession)).toEqual({
      discussionId: 'discussion',
      userId: null,
    });
  });

  it('records the discussions of a personal account for its user', () => {
    const session = createSession('member');

    expect(getDiscussionSession(session)).toBe(session);
    expect(getDiscussionFilter('discussion', session)).toEqual({
      discussionId: 'discussion',
      userId: { $in: [userId, null] },
    });
  });

  it('never proposes a change the user could not make', async () => {
    const dictionary = createDictionary();
    dictionaryService.getDictionariesByKeys.mockResolvedValue([dictionary]);
    tagService.findTags.mockResolvedValue([
      { id: 'tag-id', key: 'home', organizationId, projectId },
    ]);

    const denied: [Role, string, object][] = [
      ['reviewer', 'update_dictionary', { key: 'cta', title: 'New' }],
      ['reviewer', 'set_flag_value', { flagKey: 'x', value: true }],
      ['reviewer', 'create_tag', { key: 'home' }],
      ['member', 'delete_dictionary', { key: 'cta' }],
      ['member', 'delete_tag', { key: 'home' }],
      ['member', 'update_project', { name: 'New' }],
      ['admin', 'update_organization', { name: 'New' }],
    ];

    for (const [role, name, input] of denied) {
      const result = await callTool(createSession(role), name, input);

      expect(result.error, `${role} ${name}`).toBe('PERMISSION_DENIED');
    }
    expect(actions).toEqual([]);
  });

  it('checks the permissions again when a change is approved', async () => {
    dictionaryService.getDictionariesByKeys.mockResolvedValue([
      createDictionary(),
    ]);
    await callTool(createSession('admin'), 'delete_dictionary', { key: 'cta' });

    const result = JSON.parse(
      await applyApprovedChange(
        getOptions(createSession('member')),
        getApproval()!
      )
    );

    expect(result.error).toBe('PERMISSION_DENIED');
    expect(dictionaryService.deleteDictionaryById).not.toHaveBeenCalled();
  });

  it('follows the grants of an access key', async () => {
    const permissions: Permission[] = ['tag:read'];
    const session = createSession('admin', { authType: 'oauth2', permissions });

    expect((await callTool(session, 'list_dictionaries')).error).toBe(
      'PERMISSION_DENIED'
    );
  });

  it('only lists the projects of the user', async () => {
    const { project } = createSession('member');
    const hiddenProject = {
      id: new Types.ObjectId(),
      name: 'Hidden',
      organizationId,
      membersIds: [otherUserId],
    };
    projectService.findProjects.mockResolvedValue([project, hiddenProject]);

    const { data } = await callTool(createSession('member'), 'list_projects');

    expect(data.map(({ name }: { name: string }) => name)).toEqual(['Project']);
    expect(projectService.findProjects.mock.calls[0]![0]).toMatchObject({
      organizationId,
      $or: expect.arrayContaining([{ membersIds: userId }]),
    });
  });

  it('reads the dictionaries of the active environment only', async () => {
    const session = createSession('member', {
      session: { id: 'session-id', activeEnvironmentId: environmentId },
      environment: { id: environmentId, name: 'staging', isDefault: false },
    });
    dictionaryService.findDictionaries.mockResolvedValue([]);
    await callTool(session, 'list_dictionaries');

    const [filters] = dictionaryService.findDictionaries.mock.calls[0]!;
    expect(String(filters.environmentId)).toBe(String(environmentId));

    // A production entry must never leak into staging
    dictionaryService.getDictionariesByKeys.mockResolvedValue([
      createDictionary(),
    ]);
    expect(
      (await callTool(session, 'get_dictionary', { key: 'cta' })).error
    ).toBe('PERMISSION_DENIED');
  });

  it('refuses an environment or whole dictionaries outside the restrictions', async () => {
    const noProduction = createSession('member', {
      allowedEnvironmentIds: [String(environmentId)],
    });
    const frenchOnly = createSession('admin', { allowedLocales: ['fr'] });

    expect((await callTool(noProduction, 'list_dictionaries')).error).toBe(
      'ENVIRONMENT_NOT_ALLOWED'
    );
    expect((await callTool(frenchOnly, 'list_dictionaries')).error).toBe(
      'PERMISSION_DENIED'
    );
  });

  it('ignores the extra fields written by the model', async () => {
    await callApprovedTool(createSession('admin'), 'create_tag', {
      key: 'home',
      organizationId: 'other',
      projectId: 'other',
      creatorId: 'other',
    });

    expect(tagService.createTag).toHaveBeenCalledWith({
      key: 'home',
      organizationId,
      projectId,
      creatorId: userId,
    });
  });
});

describe('approval of the changes', () => {
  const session = createSession('admin');

  it('writes nothing before the approval and shows a diff', async () => {
    dictionaryService.getDictionariesByKeys.mockResolvedValue([
      createDictionary(),
    ]);

    const result = await callTool(session, 'update_dictionary', {
      key: 'cta',
      content: { label: 'Order' },
      summary: 'Renames the **button**.',
    });

    expect(result.status).toBe('awaiting_approval');
    expect(dictionaryService.updateDictionaryById).not.toHaveBeenCalled();
    expect(getApproval()).toMatchObject({
      tool: 'update_dictionary',
      input: { key: 'cta', content: { label: 'Order' } },
      summary: 'Renames the **button**.',
    });
    expect(getApproval()!.diff).toContain('-     "label": "Buy"');
    expect(getApproval()!.diff).toContain('+     "label": "Order"');
  });

  it('asks for one change at a time', async () => {
    const tools = createSessionTools(getOptions(session));
    const create = (key: string) =>
      tools.create_tag!.execute!({ key }, {} as never);

    await create('one');
    const second = JSON.parse((await create('two')) as string);

    expect(second.status).toBe('not_submitted');
    expect(actions).toHaveLength(1);
  });

  it('refuses an approval given for another project', async () => {
    await callTool(session, 'create_tag', { key: 'home' });

    const result = JSON.parse(
      await applyApprovedChange(
        getOptions(
          createSession('admin', {
            project: { ...session.project, id: new Types.ObjectId() },
          })
        ),
        getApproval()!
      )
    );

    expect(result.error).toBe('CONTEXT_CHANGED');
    expect(tagService.createTag).not.toHaveBeenCalled();
  });

  it('refuses an unknown tool', async () => {
    await callTool(session, 'create_tag', { key: 'home' });

    for (const tool of ['unknown', 'constructor']) {
      const result = await applyApprovedChange(getOptions(session), {
        ...getApproval()!,
        tool,
      });

      expect(JSON.parse(result).error).toBe('UNKNOWN_TOOL');
    }
  });

  it('shows the records to insert as rows', async () => {
    const records = [{ label: 'Bonjour' }, { label: 'Salut' }];
    prepareRecordInsertion.mockResolvedValue(insertPreparedRecords);
    insertPreparedRecords.mockResolvedValue(['1', '2']);

    await callTool(session, 'insert_database_records', {
      table: 'greeting',
      records,
    });
    expect(getApproval()!.rows).toEqual(records);
    expect(insertPreparedRecords).not.toHaveBeenCalled();

    const result = await applyApprovedChange(
      getOptions(session),
      getApproval()!
    );
    expect(JSON.parse(result)).toEqual({ ids: ['1', '2'] });
  });

  it('does not ask to approve an insertion the API would refuse', async () => {
    prepareRecordInsertion.mockRejectedValue(
      new GenericError('PERMISSION_DENIED')
    );

    const result = await callTool(session, 'insert_database_records', {
      table: 'greeting',
      records: [{ label: 'Bonjour' }],
    });

    expect(result.error).toBe('PERMISSION_DENIED');
    expect(actions).toEqual([]);
  });
});

describe('dictionary tools of the chat', () => {
  const session = createSession('admin');

  it('creates a variant as a versioned entry of the dictionary', async () => {
    dictionaryService.getDictionariesByKeys.mockResolvedValue([
      createDictionary(),
    ]);

    const result = await callApprovedTool(session, 'create_dictionary', {
      key: 'cta',
      variant: 'urgent',
      content: { label: 'Last chance' },
    });

    expect(result).toMatchObject({ key: 'cta', variant: 'urgent' });
    expect(dictionaryService.createDictionary).toHaveBeenCalledWith(
      expect.objectContaining({
        variant: 'urgent',
        projectIds: [String(projectId)],
        environmentId: null,
        content: new Map([['v1', { content: { label: 'Last chance' } }]]),
      })
    );
  });

  it('refuses to create an entry that exists', async () => {
    dictionaryService.getDictionariesByKeys.mockResolvedValue([
      createDictionary({ variant: 'urgent' }),
    ]);

    const result = await callTool(session, 'create_dictionary', {
      key: 'cta',
      variant: 'urgent',
    });

    expect(result.error).toContain('already has a variant "urgent"');
    expect(actions).toEqual([]);
  });

  it('deletes the targeted variant only', async () => {
    dictionaryService.getDictionariesByKeys.mockResolvedValue([
      createDictionary({ id: 'urgent-id', variant: 'urgent' }),
      createDictionary(),
    ]);

    await callApprovedTool(session, 'delete_dictionary', {
      key: 'cta',
      variant: 'urgent',
    });

    expect(
      dictionaryService.deleteDictionaryById
    ).toHaveBeenCalledExactlyOnceWith('urgent-id');
  });
});

describe('flag and experiment tools of the chat', () => {
  // Members run flags and experiments without administering the project
  const session = createSession('member');
  const scope = expect.objectContaining({ environmentId: null });
  const flag = {
    id: new Types.ObjectId(),
    key: 'content.cta',
    type: 'string',
    values: ['default', 'urgent'],
    value: 'default',
    rules: [],
    projectId,
  };
  const experimentInput = {
    name: 'CTA copy',
    flagKey: 'content.cta',
    arms: [
      { value: 'default', weight: 1, isControl: true },
      { value: 'urgent', weight: 1, isControl: false },
    ],
    allocation: 1,
    goals: [
      { key: 'signup', kind: 'event', metric: 'conversion', isPrimary: true },
    ],
    minimumDetectableEffect: 0.05,
  };
  const draft = { ...experimentInput, key: 'cta-copy', status: 'draft' };

  it('creates a content flag, notifies live sync and opens the flags', async () => {
    flagService.createContentFlag.mockResolvedValue(flag);
    const target = { type: 'dictionary', name: 'cta' };

    const result = await callApprovedTool(
      session,
      'create_content_flag',
      target
    );

    expect(flagService.createContentFlag).toHaveBeenCalledWith(
      scope,
      target,
      userId
    );
    expect(result).toMatchObject({ key: 'content.cta', value: 'default' });
    expect(sendFlagUpdate).toHaveBeenCalledOnce();
    expect(actions).toEqual(getPageActions('/flags'));
  });

  it('gives the error code to the model and stays on the page', async () => {
    flagService.getFlagByKey.mockResolvedValue(flag);
    flagService.updateFlagValue.mockRejectedValue(
      new GenericError('FLAG_VALUE_INVALID', { key: 'content.cta' })
    );

    const result = await callApprovedTool(session, 'set_flag_value', {
      flagKey: 'content.cta',
      value: 'unknown',
    });

    expect(result).toMatchObject({
      error: 'FLAG_VALUE_INVALID',
      details: { key: 'content.cta' },
    });
    expect(actions).toEqual([]);
  });

  it('creates a draft, checks it and opens its page', async () => {
    const preflight = { errors: [], warnings: [], requiredSample: 1000 };
    preflightExperiment.mockResolvedValue(preflight);
    experimentService.createExperiment.mockResolvedValue(draft);

    const result = await callApprovedTool(
      session,
      'create_experiment',
      experimentInput
    );

    expect(experimentService.createExperiment).toHaveBeenCalledWith(
      scope,
      experimentInput,
      userId
    );
    expect(result).toMatchObject({
      experiment: { key: 'cta-copy', status: 'draft' },
      preflight,
    });
    expect(experimentService.transitionExperiment).not.toHaveBeenCalled();
    expect(actions).toEqual(getPageActions('/experiments/cta-copy'));
  });

  it('rejects incomplete fields before asking the user', async () => {
    const result = await callTool(session, 'create_experiment', {
      name: 'CTA copy',
    });

    expect(result.error).toBe('INVALID_ARGUMENTS');
    expect(actions).toEqual([]);
  });

  it('starts an experiment once approved and notifies live sync', async () => {
    experimentService.getExperimentByKey.mockResolvedValue(draft);
    experimentService.transitionExperiment.mockResolvedValue({
      experiment: { ...draft, status: 'running' },
      changedFlag: flag,
    });
    const input = { experimentKey: 'cta-copy', transition: 'start' };

    await callTool(session, 'transition_experiment', input);
    expect(getApproval()!.diff).toContain('+   "status": "running"');
    expect(experimentService.transitionExperiment).not.toHaveBeenCalled();
    actions = [];

    const result = await callApprovedTool(
      session,
      'transition_experiment',
      input
    );

    expect(result.status).toBe('running');
    expect(sendFlagUpdate).toHaveBeenCalledOnce();
    expect(actions).toEqual(getPageActions('/experiments/cta-copy'));
  });
});
