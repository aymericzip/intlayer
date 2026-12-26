import { beforeEach, describe, expect, it, vi } from 'bun:test';

const findOne = vi.fn();
const getProjectById = vi.fn();

vi.mock('@schemas/cliSessionToken.schema', () => ({
  CliSessionTokenModel: { findOne, deleteOne: vi.fn() },
}));
vi.mock('@services/project.service', () => ({ getProjectById }));
vi.mock('@services/organization.service', () => ({
  getOrganizationById: async (id: string) => ({ id }),
}));
vi.mock('@services/user.service', () => ({
  getUserById: async (id: string) => ({ id }),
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
