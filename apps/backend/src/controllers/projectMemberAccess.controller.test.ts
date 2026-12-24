import { beforeEach, describe, expect, it, vi } from 'bun:test';

const { findById, save } = vi.hoisted(() => ({
  findById: vi.fn(),
  save: vi.fn(),
}));

vi.mock('@schemas/project.schema', () => ({ ProjectModel: { findById } }));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
}));

const { updateMemberAccess } = await import('./projectMemberAccess.controller');

type UpdateMemberAccessRequest = Parameters<typeof updateMemberAccess>[0];
type UpdateMemberAccessReply = Parameters<typeof updateMemberAccess>[1];

const selectedProjectId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const otherProjectId = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const memberId = '0123456789abcdef01234567';

/** Updates the access of the member and returns the status answered. */
const callUpdate = async (
  roles: string[],
  projectId?: string
): Promise<number> => {
  const reply = {
    statusCode: 200,
    code: vi.fn((statusCode: number) => {
      reply.statusCode = statusCode;
      return reply;
    }),
    status: vi.fn((statusCode: number) => {
      reply.statusCode = statusCode;
      return reply;
    }),
    send: vi.fn(() => reply),
  };

  await updateMemberAccess(
    {
      params: { userId: memberId },
      body: { projectId, allowedEnvironmentIds: null, allowedLocales: ['fr'] },
      session: {
        user: { id: 'cccccccccccccccccccccccc' },
        project: { id: selectedProjectId },
        roles,
      },
    } as unknown as UpdateMemberAccessRequest,
    reply as unknown as UpdateMemberAccessReply
  );

  return reply.statusCode;
};

describe('updateMemberAccess', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findById.mockResolvedValue({ memberAccess: [], save });
  });

  it('targets the selected project by default', async () => {
    await callUpdate(['admin']);

    expect(findById).toHaveBeenCalledWith(selectedProjectId);
    expect(save).toHaveBeenCalled();
  });

  it('lets an admin target another project', async () => {
    await callUpdate(['admin'], otherProjectId);

    expect(findById).toHaveBeenCalledWith(otherProjectId);
  });

  it('refuses another project to a project admin', async () => {
    const statusCode = await callUpdate(['project_admin'], otherProjectId);

    expect(statusCode).toBe(403);
    expect(findById).not.toHaveBeenCalled();
  });
});
