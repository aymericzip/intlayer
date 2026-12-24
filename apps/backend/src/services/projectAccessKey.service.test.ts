import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Project } from '@/types/project.types';

const accessKeys = [
  { clientId: 'first-key', userId: 'user', clientSecret: 'first' },
  { clientId: 'second-key', userId: 'user', clientSecret: 'second' },
];
const project = { id: 'project', oAuth2Access: accessKeys };
const findProject = vi.fn();
const updateProject = vi.fn();
const deleteTokens = vi.fn();

vi.mock('@schemas/project.schema', () => ({
  ProjectModel: { findOne: findProject, updateOne: updateProject },
}));
vi.mock('@schemas/oAuth2.schema', () => ({
  OAuth2AccessTokenModel: { deleteMany: deleteTokens },
}));
vi.mock('./project.service', () => ({ getProjectById: async () => project }));

const { deleteAccessKey, refreshAccessKey } =
  await import('./projectAccessKey.service');

/** Selects one key: the positional `$` then points at this very key. */
const secondKeyFilter = {
  _id: 'project',
  oAuth2Access: { $elemMatch: { clientId: 'second-key', userId: 'user' } },
};

describe('access keys of a user holding several keys', () => {
  beforeEach(() => {
    findProject.mockReset().mockResolvedValue(project);
    updateProject.mockReset().mockResolvedValue({ modifiedCount: 1 });
    deleteTokens.mockReset().mockResolvedValue({ deletedCount: 1 });
  });

  it('refreshes the secret of the requested key only', async () => {
    await refreshAccessKey('second-key', 'project', 'user');

    expect(updateProject).toHaveBeenCalledExactlyOnceWith(secondKeyFilter, {
      $set: { 'oAuth2Access.$.clientSecret': expect.any(String) },
    });
  });

  it('revokes the tokens issued with the previous secret', async () => {
    await refreshAccessKey('second-key', 'project', 'user');

    expect(deleteTokens).toHaveBeenCalledExactlyOnceWith({
      clientId: 'second-key',
    });
  });

  it('refuses to refresh the key of another user', async () => {
    findProject.mockResolvedValue(null);

    await expect(
      refreshAccessKey('second-key', 'project', 'other-user')
    ).rejects.toThrow();
    expect(findProject.mock.calls[0]?.[0]).toMatchObject({
      oAuth2Access: {
        $elemMatch: { clientId: 'second-key', userId: 'other-user' },
      },
    });
    expect(updateProject).not.toHaveBeenCalled();
    expect(deleteTokens).not.toHaveBeenCalled();
  });

  it('deletes the key in its project only', async () => {
    await deleteAccessKey('second-key', project as unknown as Project, 'user');

    expect(updateProject.mock.calls[0]?.[0]).toEqual(secondKeyFilter);
  });
});
