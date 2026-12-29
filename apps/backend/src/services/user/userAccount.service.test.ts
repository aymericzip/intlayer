import { beforeEach, describe, expect, it, vi } from 'bun:test';

const userId = '0123456789abcdef01234567';
const adminId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const otherUserId = 'bbbbbbbbbbbbbbbbbbbbbbbb';

/** Steps run by the service, in order. */
const steps: string[] = [];
let user: Record<string, unknown> | null;
let organizations: Record<string, unknown>[];
let isArchiveFailing = false;

const createAction = vi.fn();
const updateAction = vi.fn();

vi.doMock('@logger', () => ({
  logger: { info: () => {}, warn: () => {}, error: () => {} },
}));
vi.doMock('@schemas/adminAction.schema', () => ({
  AdminActionModel: { create: createAction, updateOne: updateAction },
}));
vi.doMock('@schemas/organization.schema', () => ({
  OrganizationModel: { find: async () => organizations },
}));
vi.doMock('@schemas/project.schema', () => ({
  ProjectModel: {
    find: () => ({ lean: async () => [{ _id: 'project', name: 'Shop' }] }),
  },
}));
vi.doMock('@schemas/dictionary.schema', () => ({
  DictionaryModel: { countDocuments: async () => 4 },
}));
vi.doMock('@services/organizationDeletion.service', () => ({
  deleteOrganizationAndData: async ({ id }: { id: string }) => {
    if (isArchiveFailing) throw new Error('No archive bucket');
    steps.push(`delete workspace ${id}`);
  },
  hasBillableSubscription: ({ plan }: { plan?: unknown }) => Boolean(plan),
}));
vi.doMock('@services/user.service', () => ({
  getUserById: async () => user,
  deleteUser: async () => steps.push('delete user'),
}));
vi.doMock('@services/user/userActivity.service', () => ({
  getUserActivity: async () => ({ activeSessionCount: 2, lastActiveAt: null }),
}));
vi.doMock('@services/user/userCredentials.service', () => ({
  revokeUserSessions: async () => steps.push('revoke sessions'),
}));

const { deleteUserAccount, getUserDeletionImpact, revokeUserSessionsAsAdmin } =
  await import('./userAccount.service');

const ownWorkspace = {
  id: 'cccccccccccccccccccccccc',
  name: 'Own',
  membersIds: [userId],
  adminsIds: [userId],
};
const sharedWorkspace = {
  id: 'dddddddddddddddddddddddd',
  name: 'Shared',
  membersIds: [userId, otherUserId],
  adminsIds: [userId],
};
const context = {
  admin: { id: adminId, email: 'admin@example.org' },
  confirmedEmail: 'probe@example.org',
  reason: 'Probe account',
} as unknown as Parameters<typeof deleteUserAccount>[2];

beforeEach(() => {
  steps.length = 0;
  isArchiveFailing = false;
  user = { id: userId, email: 'probe@example.org' };
  organizations = [ownWorkspace, sharedWorkspace];
  createAction.mockReset().mockImplementation(async () => {
    steps.push('record');
    return { _id: 'action' };
  });
  updateAction.mockReset().mockResolvedValue({});
});

describe('getUserDeletionImpact', () => {
  it('separates the workspaces deleted from the shared ones', async () => {
    const { impact } = await getUserDeletionImpact(userId, adminId);

    expect(impact.protections).toEqual([]);
    expect(impact.workspaces).toMatchObject([
      {
        id: ownWorkspace.id,
        isDeletedWithAccount: true,
        isLeftWithoutAdmin: false,
        projectNames: ['Shop'],
        dictionaryCount: 4,
      },
      {
        id: sharedWorkspace.id,
        isDeletedWithAccount: false,
        isLeftWithoutAdmin: true,
      },
    ]);
  });
});

describe('deleteUserAccount', () => {
  it('records the action, then deletes only the workspaces nobody else uses', async () => {
    const deletedIds = await deleteUserAccount(
      userId,
      [ownWorkspace.id],
      context
    );

    expect(deletedIds).toEqual([ownWorkspace.id]);
    expect(steps).toEqual([
      'record',
      'revoke sessions',
      `delete workspace ${ownWorkspace.id}`,
      'delete user',
    ]);
    expect(createAction.mock.calls[0]?.[0]).toMatchObject({
      action: 'deleteUserAccount',
      adminEmail: 'admin@example.org',
      targetEmail: 'probe@example.org',
      reason: 'Probe account',
    });
    expect(updateAction.mock.calls[0]?.[1]).toEqual({
      $set: { status: 'completed' },
    });
  });

  it.each([
    ['another email', [ownWorkspace.id], 'other@example.org'],
    ['a missing workspace', [], 'probe@example.org'],
    [
      'a shared workspace',
      [ownWorkspace.id, sharedWorkspace.id],
      'probe@example.org',
    ],
  ])('refuses %s', async (_label, organizationIds, confirmedEmail) => {
    await expect(
      deleteUserAccount(userId, organizationIds, { ...context, confirmedEmail })
    ).rejects.toMatchObject({ errorKey: 'USER_ACCOUNT_CONFIRMATION_MISMATCH' });
    expect(steps).toEqual([]);
  });

  it.each([
    ['admin', { role: 'admin' }, ownWorkspace],
    ['self', { id: adminId }, ownWorkspace],
    ['subscription', {}, { ...ownWorkspace, plan: { status: 'active' } }],
  ])(
    'refuses a protected account: %s',
    async (protection, fields, workspace) => {
      user = { ...user, ...fields };
      organizations = [workspace];

      await expect(
        deleteUserAccount(userId, [ownWorkspace.id], context)
      ).rejects.toMatchObject({
        errorKey: 'USER_ACCOUNT_PROTECTED',
        messageDetails: { protections: [protection] },
      });
      expect(steps).toEqual([]);
    }
  );

  it('keeps the user and records the failure when a workspace cannot be deleted', async () => {
    isArchiveFailing = true;

    await expect(
      deleteUserAccount(userId, [ownWorkspace.id], context)
    ).rejects.toThrow('No archive bucket');
    expect(steps).not.toContain('delete user');
    expect(updateAction.mock.calls[0]?.[1]).toEqual({
      $set: { status: 'failed', errorMessage: 'No archive bucket' },
    });
  });

  it('does nothing when the action cannot be recorded', async () => {
    createAction.mockReset().mockRejectedValue(new Error('Mongo is down'));

    await expect(
      deleteUserAccount(userId, [ownWorkspace.id], context)
    ).rejects.toThrow('Mongo is down');
    expect(steps).toEqual([]);
  });
});

describe('revokeUserSessionsAsAdmin', () => {
  it('needs the email of the account', async () => {
    await expect(
      revokeUserSessionsAsAdmin(userId, {
        ...context,
        confirmedEmail: 'other@example.org',
      })
    ).rejects.toMatchObject({ errorKey: 'USER_ACCOUNT_CONFIRMATION_MISMATCH' });
    expect(steps).toEqual([]);

    await revokeUserSessionsAsAdmin(userId, context);
    expect(steps).toEqual(['record', 'revoke sessions']);
  });
});
