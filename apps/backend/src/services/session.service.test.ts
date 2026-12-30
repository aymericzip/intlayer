import { beforeEach, describe, expect, it, vi } from 'bun:test';

const sessionUpdateOne = vi.fn();
const userUpdateOne = vi.fn();
const cliSessionUpdateOne = vi.fn();

vi.mock('@schemas/session.schema', () => ({
  SessionModel: { updateOne: sessionUpdateOne },
}));
vi.mock('@schemas/user.schema', () => ({
  UserModel: { updateOne: userUpdateOne },
}));

vi.mock('@schemas/cliSessionToken.schema', () => ({
  CliSessionTokenModel: { updateOne: cliSessionUpdateOne },
}));

const {
  clearZombieSessionContext,
  restoreSessionContext,
  setActiveEnvironment,
  setActiveSessionContext,
} = await import('./session.service');

const sessionId = '64b000000000000000000001';
const userId = '64b000000000000000000002';
const organizationId = '64b000000000000000000003';
const projectId = '64b000000000000000000004';

describe('stored context', () => {
  beforeEach(() => {
    sessionUpdateOne.mockReset();
    userUpdateOne.mockReset();
  });

  // Mongoose has no `id` path: a filter on it matches no session
  it('restores the last context by _id', async () => {
    await restoreSessionContext({
      sessionId,
      currentOrganizationId: null,
      currentProjectId: null,
      lastActiveOrganizationId: organizationId,
      lastActiveProjectId: projectId,
    });

    expect(sessionUpdateOne.mock.calls[0]?.[0]).toEqual({ _id: sessionId });
  });

  it('clears a deleted project by _id', async () => {
    await clearZombieSessionContext({
      sessionId,
      userId,
      storedOrganizationId: organizationId,
      organizationExists: true,
      storedProjectId: projectId,
      projectExists: false,
    });

    expect(sessionUpdateOne).toHaveBeenCalledExactlyOnceWith(
      { _id: sessionId },
      { $set: { activeProjectId: null, activeEnvironmentId: null } }
    );
  });
});

describe('setActiveSessionContext', () => {
  beforeEach(() => {
    sessionUpdateOne.mockReset();
    userUpdateOne.mockReset();
    cliSessionUpdateOne.mockReset();
    cliSessionUpdateOne.mockResolvedValue({ matchedCount: 1 });
  });

  it('activates an organization and clears the project context', async () => {
    await setActiveSessionContext({
      sessionId,
      userId,
      organizationId,
      projectId: null,
    });

    expect(sessionUpdateOne).toHaveBeenCalledWith(
      { _id: sessionId },
      {
        $set: {
          activeOrganizationId: organizationId,
          activeProjectId: null,
          activeEnvironmentId: null,
        },
      }
    );
    expect(userUpdateOne).toHaveBeenCalledTimes(1);
    expect(String(userUpdateOne.mock.calls[0]?.[0]._id)).toBe(userId);
    expect(userUpdateOne.mock.calls[0]?.[1]).toEqual({
      $set: {
        lastActiveOrganizationId: organizationId,
        lastActiveProjectId: null,
      },
    });
  });

  it('activates a project on the given environment', async () => {
    await setActiveSessionContext({
      sessionId,
      userId,
      organizationId,
      projectId,
      environmentId: 'environment-1',
    });

    expect(sessionUpdateOne).toHaveBeenCalledWith(
      { _id: sessionId },
      {
        $set: {
          activeOrganizationId: organizationId,
          activeProjectId: projectId,
          activeEnvironmentId: 'environment-1',
        },
      }
    );
  });

  it('skips the user write when no user is known', async () => {
    await setActiveSessionContext({
      sessionId,
      userId: null,
      organizationId,
      projectId: null,
    });

    expect(sessionUpdateOne).toHaveBeenCalledTimes(1);
    expect(userUpdateOne).not.toHaveBeenCalled();
  });

  it('moves a CLI session without touching the dashboard context', async () => {
    await setActiveSessionContext({
      sessionId,
      isCliSession: true,
      userId,
      organizationId,
      projectId,
    });

    expect(cliSessionUpdateOne).toHaveBeenCalledWith(
      {
        _id: sessionId,
        $or: [
          { scope: { $in: ['user', null] } },
          { scope: 'organization', organizationId },
          { scope: 'project', projectId },
        ],
      },
      { $set: { organizationId, projectId, environmentId: null } }
    );
    expect(sessionUpdateOne).not.toHaveBeenCalled();
    expect(userUpdateOne).not.toHaveBeenCalled();
  });

  it('refuses a CLI session leaving its scope', async () => {
    cliSessionUpdateOne.mockResolvedValue({ matchedCount: 0 });

    await expect(
      setActiveSessionContext({
        sessionId,
        isCliSession: true,
        userId,
        organizationId,
        projectId: null,
      })
    ).rejects.toMatchObject({ errorKey: 'PERMISSION_DENIED' });
  });
});

describe('setActiveEnvironment', () => {
  it('writes to the store of the session', async () => {
    cliSessionUpdateOne.mockReset();
    sessionUpdateOne.mockReset();

    await setActiveEnvironment({ id: sessionId, isCliSession: true }, 'env-1');
    expect(cliSessionUpdateOne).toHaveBeenCalledWith(
      { _id: sessionId },
      { $set: { environmentId: 'env-1' } }
    );
    expect(sessionUpdateOne).not.toHaveBeenCalled();

    await setActiveEnvironment({ id: sessionId }, null);
    expect(sessionUpdateOne).toHaveBeenCalledWith(
      { _id: sessionId },
      { $set: { activeEnvironmentId: null } }
    );
  });
});
