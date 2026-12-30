import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { UserRoutes } from '@intlayer/backend-contract/user';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import type { FastifyReply } from 'fastify';

const { userAccountServiceMock, userServiceMock, sendVerificationEmailMock } =
  vi.hoisted(() => ({
    userAccountServiceMock: {
      deleteUserAccount: vi.fn(),
      getUserDeletionImpact: vi.fn(),
      revokeUserSessionsAsAdmin: vi.fn(),
    },
    userServiceMock: {
      getUserById: vi.fn(),
      getUserByEmail: vi.fn(),
      updateUserById: vi.fn(),
    },
    sendVerificationEmailMock: vi.fn(),
  }));

vi.mock('@services/user.service', () => userServiceMock);
vi.mock('@services/email.service', () => ({ sendEmail: vi.fn() }));
vi.mock('@services/user/avatarUpload.service', () => ({
  deleteUserAvatar: vi.fn(),
  uploadUserAvatar: vi.fn(),
  validateAvatarUpload: vi.fn(),
}));
vi.mock('@utils/auth/getAuth', () => ({
  getAuthSingleton: () => ({
    api: { sendVerificationEmail: sendVerificationEmailMock },
  }),
}));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
}));

vi.mock('@services/user/userAccount.service', () => userAccountServiceMock);

const {
  deleteUserAccount,
  getUserByEmail,
  getUserDeletionImpact,
  revokeUserSessions,
  updateUser,
} = await import('./user.controller');

type UpdateUserRequest = ContractRequest<UserRoutes['updateUser']>;
type UpdateUserBody = UpdateUserRequest['body'];

const targetUserId = '0123456789abcdef01234567';
const adminUserId = 'aaaaaaaaaaaaaaaaaaaaaaaa';

const targetUser = {
  id: targetUserId,
  email: 'old@example.org',
  name: 'Target',
  emailVerified: true,
};

/** Builds a request as the contract hands it to the controller. */
const createRequest = (
  body: UpdateUserBody,
  roles: string[]
): UpdateUserRequest =>
  ({
    body,
    session: {
      user: { id: adminUserId, email: 'admin@example.org' },
      roles,
    },
  }) as unknown as UpdateUserRequest;

/** Records the status and payload the controller answers with. */
const createReply = () => {
  const reply = {
    statusCode: 200,
    payload: undefined as unknown,
    request: undefined,
    code: vi.fn((statusCode: number) => {
      reply.statusCode = statusCode;
      return reply;
    }),
    status: vi.fn((statusCode: number) => {
      reply.statusCode = statusCode;
      return reply;
    }),
    send: vi.fn((payload: unknown) => {
      reply.payload = payload;
      return reply;
    }),
  };

  return reply;
};

describe('updateUser email changes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    userServiceMock.getUserById.mockResolvedValue(targetUser);
    userServiceMock.getUserByEmail.mockResolvedValue(null);
    userServiceMock.updateUserById.mockImplementation(
      async (_userId: string, updates: Record<string, unknown>) => ({
        ...targetUser,
        ...updates,
      })
    );
    sendVerificationEmailMock.mockResolvedValue({ status: true });
  });

  it('lets an admin set a new email, saved unverified, and sends a verification link', async () => {
    const reply = createReply();

    await updateUser(
      createRequest({ id: targetUserId, email: '  New@Example.org ' }, [
        'admin',
      ]),
      reply as unknown as FastifyReply
    );

    expect(userServiceMock.updateUserById).toHaveBeenCalledWith(targetUserId, {
      id: targetUserId,
      email: 'new@example.org',
      emailVerified: false,
    });
    expect(sendVerificationEmailMock).toHaveBeenCalledWith({
      body: { email: 'new@example.org', callbackURL: process.env.STUDIO_URL },
    });
    expect(reply.statusCode).toBe(200);
  });

  it('keeps the new email verified when the admin says so, without sending a link', async () => {
    await updateUser(
      createRequest(
        { id: targetUserId, email: 'new@example.org', emailVerified: true },
        ['admin']
      ),
      createReply() as unknown as FastifyReply
    );

    expect(userServiceMock.updateUserById).toHaveBeenCalledWith(
      targetUserId,
      expect.objectContaining({
        email: 'new@example.org',
        emailVerified: true,
      })
    );
    expect(sendVerificationEmailMock).not.toHaveBeenCalled();
  });

  it('rejects an email already used by another user', async () => {
    userServiceMock.getUserByEmail.mockResolvedValue({
      id: 'bbbbbbbbbbbbbbbbbbbbbbbb',
      email: 'taken@example.org',
    });
    const reply = createReply();

    await updateUser(
      createRequest({ id: targetUserId, email: 'taken@example.org' }, [
        'admin',
      ]),
      reply as unknown as FastifyReply
    );

    expect(userServiceMock.updateUserById).not.toHaveBeenCalled();
    expect(reply.statusCode).toBeGreaterThanOrEqual(400);
  });

  it('leaves the verification status alone when the email is unchanged', async () => {
    await updateUser(
      createRequest(
        { id: targetUserId, email: 'OLD@example.org', name: 'Renamed' },
        ['admin']
      ),
      createReply() as unknown as FastifyReply
    );

    expect(userServiceMock.updateUserById).toHaveBeenCalledWith(targetUserId, {
      id: targetUserId,
      name: 'Renamed',
    });
    expect(sendVerificationEmailMock).not.toHaveBeenCalled();
  });

  it('ignores the email sent by a non-admin', async () => {
    userServiceMock.getUserById.mockResolvedValue({
      ...targetUser,
      id: adminUserId,
      email: 'admin@example.org',
    });

    await updateUser(
      createRequest(
        { id: adminUserId, email: 'hijack@example.org', name: 'Self' },
        ['user']
      ),
      createReply() as unknown as FastifyReply
    );

    expect(userServiceMock.updateUserById).toHaveBeenCalledWith(adminUserId, {
      id: adminUserId,
      name: 'Self',
    });
    expect(userServiceMock.getUserByEmail).not.toHaveBeenCalled();
  });
});

describe('getUserByEmail', () => {
  const lookUp = async (foundUser: object | null): Promise<number> => {
    userServiceMock.getUserByEmail.mockResolvedValue(foundUser);
    const reply = createReply();

    await getUserByEmail(
      {
        params: { email: 'someone@example.org' },
        session: { user: { id: adminUserId }, roles: ['user'] },
      } as never,
      reply as unknown as FastifyReply
    );

    return reply.statusCode;
  };

  it('does not tell a user whether an email is registered', async () => {
    expect(await lookUp(null)).toBe(403);
    expect(await lookUp(targetUser)).toBe(403);
  });
});

describe('admin actions on an account', () => {
  const createAccountRequest = (session: object) => ({
    params: { userId: targetUserId },
    body: { email: targetUser.email, reason: 'Probe', organizationIds: [] },
    session: {
      user: { id: adminUserId, email: 'admin@example.org' },
      ...session,
    },
  });

  it.each([
    ['getUserDeletionImpact', getUserDeletionImpact],
    ['revokeUserSessions', revokeUserSessions],
    ['deleteUserAccount', deleteUserAccount],
  ])(
    '%s refuses users and access keys without the grant',
    async (_name, handler) => {
      vi.clearAllMocks();

      for (const session of [
        { roles: ['user'] },
        { roles: ['admin'], permissions: [], accessKeyId: 'client' },
      ]) {
        const reply = createReply();
        await handler(
          createAccountRequest(session) as never,
          reply as unknown as FastifyReply
        );
        expect(reply.statusCode).toBe(403);
      }

      for (const serviceFunction of Object.values(userAccountServiceMock)) {
        expect(serviceFunction).not.toHaveBeenCalled();
      }
    }
  );

  it('acts as the signed-in admin', async () => {
    userAccountServiceMock.deleteUserAccount.mockResolvedValue([]);
    const reply = createReply();

    await deleteUserAccount(
      createAccountRequest({
        roles: ['admin'],
        permissions: ['user:admin'],
      }) as never,
      reply as unknown as FastifyReply
    );

    expect(reply.statusCode).toBe(200);
    expect(userAccountServiceMock.deleteUserAccount).toHaveBeenCalledWith(
      targetUserId,
      [],
      {
        admin: { id: adminUserId, email: 'admin@example.org' },
        confirmedEmail: targetUser.email,
        reason: 'Probe',
      }
    );
  });
});
