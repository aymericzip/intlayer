import { beforeEach, describe, expect, it, vi } from 'bun:test';

const findOne = vi.fn();
const getProjectById = vi.fn();
let userRole = 'user';

vi.mock('@schemas/cliSessionToken.schema', () => ({
  CliSessionTokenModel: { findOne, deleteOne: vi.fn() },
}));
vi.mock('@services/project.service', () => ({ getProjectById }));
vi.mock('@services/organization.service', () => ({
  getOrganizationById: async (id: string) => ({ id, membersIds: ['user'] }),
}));
vi.mock('@services/user.service', () => ({
  getUserById: async (id: string) => ({ id, role: userRole }),
}));

const { getCliSessionTokenContext } = await import('./cliSessionToken.service');

const storedToken = {
  _id: '64b000000000000000000001',
  userId: 'user',
  organizationId: 'organization',
  projectId: 'project' as string | null,
  environmentId: null as string | null,
  expiresAt: new Date(Date.now() + 60_000),
};

describe('getCliSessionTokenContext', () => {
  beforeEach(() => {
    getProjectById.mockReset();
    getProjectById.mockResolvedValue({
      id: 'project',
      environments: [
        { id: 'production', name: 'production', isDefault: true },
        { id: 'staging', name: 'staging', isDefault: false },
      ],
      memberAccess: [{ userId: 'user', allowedEnvironmentIds: ['staging'] }],
    });
  });

  it('opens an allowed environment to a member kept out of production', async () => {
    findOne.mockResolvedValue(storedToken);
    const context = await getCliSessionTokenContext('clisession_1');

    expect(context.session).toMatchObject({
      id: storedToken._id,
      isCliSession: true,
      activeProjectId: 'project',
      activeEnvironmentId: 'staging',
    });
    expect(context.allowedEnvironmentIds).toEqual(['staging']);
  });

  it('uses the selected environment', async () => {
    findOne.mockResolvedValue({ ...storedToken, environmentId: 'staging' });
    const context = await getCliSessionTokenContext('clisession_1');

    expect(String(context.session?.activeEnvironmentId)).toBe('staging');
    expect(context.environment?.name).toBe('staging');
  });

  it('falls back to production without environment limit', async () => {
    getProjectById.mockResolvedValue({
      ...(await getProjectById()),
      memberAccess: [],
    });

    for (const environmentId of [null, 'deleted']) {
      findOne.mockResolvedValue({ ...storedToken, environmentId });
      const context = await getCliSessionTokenContext('clisession_1');

      expect(context.session?.activeEnvironmentId).toBeUndefined();
      expect(context.environment?.name).toBe('production');
    }
  });

  it('stays valid without a project, to select one', async () => {
    findOne.mockResolvedValue({ ...storedToken, projectId: null });
    const context = await getCliSessionTokenContext('clisession_1');

    expect(context.project).toBeNull();
    expect(getProjectById).not.toHaveBeenCalled();
  });
});

describe('getCliSessionTokenContext with a target', () => {
  const organizationId = 'organization';
  const targetId = '64b0000000000000000000aa';
  const target = { projectId: targetId };
  const targetProject = {
    id: targetId,
    organizationId,
    membersIds: ['user'],
    environments: [
      { id: 'production', name: 'production', isDefault: true },
      { id: 'staging', name: 'staging', isDefault: false },
    ],
  };

  beforeEach(() => {
    userRole = 'user';
    getProjectById.mockReset();
    getProjectById.mockResolvedValue(targetProject);
    findOne.mockResolvedValue({ ...storedToken, scope: 'organization' });
  });

  it('opens another project and environment without selecting them', async () => {
    const context = await getCliSessionTokenContext('clisession_1', {
      ...target,
      environmentId: 'staging',
    });

    expect(context.project?.id).toBe(targetId);
    expect(context.session).toMatchObject({
      activeProjectId: targetId,
      activeEnvironmentId: 'staging',
      cliSessionScope: 'organization',
    });
  });

  it('refuses an unknown environment instead of opening production', async () => {
    await expect(
      getCliSessionTokenContext('clisession_1', {
        ...target,
        environmentId: 'deleted',
      })
    ).rejects.toMatchObject({ errorKey: 'ENVIRONMENT_NOT_FOUND' });
  });

  it('refuses a project out of the scope of the token', async () => {
    findOne.mockResolvedValue({ ...storedToken, scope: 'project' });
    await expect(
      getCliSessionTokenContext('clisession_1', target)
    ).rejects.toMatchObject({ errorKey: 'PERMISSION_DENIED' });

    findOne.mockResolvedValue({ ...storedToken, scope: 'organization' });
    getProjectById.mockResolvedValue({
      ...targetProject,
      organizationId: 'other',
    });
    await expect(
      getCliSessionTokenContext('clisession_1', target)
    ).rejects.toMatchObject({ errorKey: 'PERMISSION_DENIED' });
  });

  it('refuses a project the user is not a member of', async () => {
    getProjectById.mockResolvedValue({ ...targetProject, membersIds: [] });

    await expect(
      getCliSessionTokenContext('clisession_1', target)
    ).rejects.toMatchObject({ errorKey: 'PERMISSION_DENIED' });

    // Neither does a platform admin with a limited token
    userRole = 'admin';
    await expect(
      getCliSessionTokenContext('clisession_1', target)
    ).rejects.toMatchObject({ errorKey: 'PERMISSION_DENIED' });
  });

  it('gives a project token no right on the organization', async () => {
    findOne.mockResolvedValue({ ...storedToken, scope: 'project' });
    const { permissions } = await getCliSessionTokenContext('clisession_1');

    expect(permissions).toContain('dictionary:write');
    expect(permissions).not.toContain('organization:admin');
    expect(permissions).not.toContain('user:admin');
  });
});
