import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { ProjectDocument } from '@/types/project.types';

const updateSession = vi.fn();

vi.mock('@schemas/session.schema', () => ({
  SessionModel: { updateOne: updateSession },
}));

const { resolveSessionEnvironment } = await import('./environment.service');

const sessionId = '64b000000000000000000001';
const stagingId = '64b000000000000000000002';

/** Resolves the environment of a session of a project. */
const resolve = (
  environments: object[],
  sessionEnvironmentId: string | null = null,
  allowedEnvironmentIds: (string | null)[] | null = null
) =>
  resolveSessionEnvironment({
    projectData: { environments } as unknown as ProjectDocument,
    sessionId,
    sessionEnvironmentId,
    limits: { allowedEnvironmentIds, roles: ['project_user'] },
  });

describe('resolveSessionEnvironment', () => {
  beforeEach(() => updateSession.mockReset());

  it('stays in production when the project stores no default environment', async () => {
    await expect(
      resolve([{ id: stagingId, name: 'staging', isDefault: false }])
    ).resolves.toEqual({ environmentAPI: null, resolvedEnvironmentId: null });
    expect(updateSession).not.toHaveBeenCalled();
  });

  it('masks the AI key: the session is sent to every member', async () => {
    const { environmentAPI } = await resolve(
      [
        {
          id: stagingId,
          name: 'staging',
          isDefault: false,
          configuration: { ai: { apiKey: 'sk-secret-key-123456789' } },
        },
      ],
      stagingId
    );

    expect(environmentAPI?.id).toBe(stagingId);
    expect(environmentAPI?.configuration?.ai?.apiKey).toBe(
      'sk-secre***********6789'
    );
  });

  it('resets a session whose environment was deleted', async () => {
    await resolve([{ id: stagingId, name: 'staging' }], 'deleted');

    expect(updateSession).toHaveBeenCalledExactlyOnceWith(
      { _id: sessionId },
      { $set: { activeEnvironmentId: null } }
    );
  });

  it('selects the first allowed environment of a member kept out of production', async () => {
    const { resolvedEnvironmentId } = await resolve(
      [
        { id: 'production', name: 'production', isDefault: true },
        { id: stagingId, name: 'staging', isDefault: false },
      ],
      null,
      [stagingId]
    );

    expect(resolvedEnvironmentId).toBe(stagingId);
    expect(updateSession).toHaveBeenCalledExactlyOnceWith(
      { _id: sessionId },
      { $set: { activeEnvironmentId: stagingId } }
    );
  });
});
