import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply, FastifyRequest } from 'fastify';

const setActiveSessionContext = vi.fn();

const organizations: Record<string, object> = {
  mine: { id: 'mine', adminsIds: ['user'], membersIds: ['user'] },
  other: { id: 'other', adminsIds: ['stranger'], membersIds: ['stranger'] },
};
const projects: Record<string, object> = {
  current: { id: 'current', organizationId: 'mine' },
  sibling: { id: 'sibling', organizationId: 'mine' },
  foreign: { id: 'foreign', organizationId: 'other' },
};

vi.mock('@services/project.service', () => ({
  getProjectById: async (id: string) => projects[id],
}));
vi.mock('@services/organization.service', () => ({
  getOrganizationById: async (id: string) => organizations[id],
}));
vi.mock('@services/session.service', () => ({ setActiveSessionContext }));
vi.mock('@services/ci.service', () => ({}));
vi.mock('@services/dictionary.service', () => ({}));
vi.mock('@services/project/projectScreenshot.service', () => ({}));
vi.mock('@services/projectDeletion.service', () => ({
  deleteProjectAndData: vi.fn(),
  getProjectDeletionImpact: vi.fn(),
}));
vi.mock('@services/user.service', () => ({}));
vi.mock('@services/webhook.service', () => ({}));
vi.mock('@schemas/session.schema', () => ({}));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const { deleteProject, selectProject } = await import('./project.controller');

/** Request of an organization admin signed in with a CLI session token. */
const createRequest = (projectId: string) =>
  ({
    params: { projectId },
    session: {
      session: { id: 'token', isCliSession: true },
      user: { id: 'user' },
      organization: organizations.mine,
      project: projects.current,
      roles: ['user', 'org_admin', 'org_user'],
    },
  }) as unknown as FastifyRequest<{ Params: { projectId: string } }>;

const createReply = () => {
  const reply = {
    code: vi.fn(() => reply),
    status: vi.fn(() => reply),
    send: vi.fn(),
  };
  return reply;
};

describe('project selection with a CLI session token', () => {
  beforeEach(() => setActiveSessionContext.mockReset());

  it('selects another project of the organization on the token', async () => {
    const reply = createReply();
    await selectProject(
      createRequest('sibling'),
      reply as unknown as FastifyReply
    );

    expect(setActiveSessionContext).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionId: 'token',
        isCliSession: true,
        organizationId: 'mine',
        projectId: 'sibling',
      })
    );
  });

  it('refuses the project of an organization the user is not in', async () => {
    const reply = createReply();
    await selectProject(
      createRequest('foreign'),
      reply as unknown as FastifyReply
    );

    expect(setActiveSessionContext).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  it('cannot delete the project', async () => {
    const reply = createReply();
    await deleteProject(
      createRequest('current'),
      reply as unknown as FastifyReply
    );

    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });
});
