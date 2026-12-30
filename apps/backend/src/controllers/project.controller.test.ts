import { describe, expect, it, vi } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import compress from '@fastify/compress';
import { projectContract } from '@intlayer/backend-contract/project';
import { rewriteS3UrlsOnSend } from '@utils/s3/s3Url';
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import {
  pushProjectConfiguration,
  type PushProjectConfigurationBody,
  updateProjectMembers,
} from './project.controller';

const project: {
  id: string;
  organizationId: string;
  sidebarSections?: Record<string, boolean | string>;
} = { id: 'project', organizationId: 'organization' };
const updateProjectById = vi.fn(async (_projectId: string, update: object) => ({
  ...project,
  ...update,
}));

vi.mock('@services/project.service', () => ({
  getProjectById: async () => project,
  updateProjectById: (...args: Parameters<typeof updateProjectById>) =>
    updateProjectById(...args),
}));
vi.mock('@utils/permissions', () => ({ hasPermission: () => () => true }));
vi.mock('@services/ci.service', () => ({}));
vi.mock('@services/dictionary.service', () => ({}));
const { hasNewApplicationUrl, refreshApplicationCapture } = vi.hoisted(() => ({
  hasNewApplicationUrl: vi.fn(() => false),
  refreshApplicationCapture: vi.fn(async () => ({})),
}));
vi.mock('@services/project/projectScreenshot.service', () => ({
  hasNewApplicationUrl,
  refreshApplicationCapture,
}));
vi.mock('@services/session.service', () => ({}));
vi.mock('@services/user.service', () => ({
  getUsersByIds: async (userIds: string[]) => userIds.map((id) => ({ id })),
}));
vi.mock('@services/webhook.service', () => ({}));
vi.mock('@schemas/session.schema', () => ({}));
vi.mock('@logger', () => ({ logger: {} }));

const session = {
  user: { id: 'member' },
  organization: { id: 'organization' },
  project,
};

const push = async (body: PushProjectConfigurationBody) => {
  const request = {
    session,
    body: projectContract.routes.pushProjectConfiguration.schemas.body.parse(
      body
    ),
  } as unknown as FastifyRequest<{ Body: PushProjectConfigurationBody }>;
  const reply = { send: vi.fn() };
  await pushProjectConfiguration(request, reply as unknown as FastifyReply);
  return reply.send;
};

describe('pushProjectConfiguration', () => {
  const configuration = {
    internationalization: { locales: ['en'] },
  } satisfies PushProjectConfigurationBody;

  it('finishes sending the compressed project before the handler resolves', async () => {
    const application = Fastify();
    application.addHook('onSend', rewriteS3UrlsOnSend);
    await application.register(compress, { threshold: 1, syncThreshold: 0 });
    application.addHook('preHandler', async (request) => {
      Object.assign(request, { session });
    });
    application.put('/configuration', pushProjectConfiguration);

    try {
      const response = await application.inject({
        method: 'PUT',
        url: '/configuration',
        headers: { 'accept-encoding': 'gzip' },
        payload: configuration,
      });
      expect(response.statusCode).toBe(200);
      expect(response.headers['content-encoding']).toBe('gzip');
      expect(
        JSON.parse(gunzipSync(response.rawPayload).toString())
      ).toMatchObject({
        data: { configuration },
      });
    } finally {
      await application.close();
    }
  });

  it('stores all three defaults with a server-generated push ID and returns the updated project', async () => {
    const sidebarSections = { database: true, flags: false, variants: true };
    const send = await push({ ...configuration, sidebarSections });
    const savedSections = { ...sidebarSections, pushId: expect.any(String) };

    expect(updateProjectById).toHaveBeenCalledWith(project.id, {
      configuration,
      sidebarSections: savedSections,
    });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ sidebarSections: savedSections }),
      })
    );
  });

  it('keeps the push ID until a section default changes', async () => {
    const sidebarSections = {
      database: false,
      variants: false,
      flags: true,
      experiments: false,
      editor: true,
      analytics: false,
    };
    project.sidebarSections = { ...sidebarSections, pushId: 'stored' };
    updateProjectById.mockClear();

    try {
      await push({ ...configuration, sidebarSections });
      expect(updateProjectById).toHaveBeenLastCalledWith(project.id, {
        configuration,
        sidebarSections: { ...sidebarSections, pushId: 'stored' },
      });

      await push({
        ...configuration,
        sidebarSections: { ...sidebarSections, analytics: true },
      });
      const [, update] = updateProjectById.mock.lastCall as [
        string,
        { sidebarSections: { analytics: boolean; pushId: string } },
      ];
      expect(update.sidebarSections.analytics).toBe(true);
      expect(update.sidebarSections.pushId).not.toBe('stored');
    } finally {
      delete project.sidebarSections;
    }
  });

  it('stores the detected framework on the project, not in its configuration', async () => {
    updateProjectById.mockClear();
    await push({ ...configuration, framework: 'nextjs' });
    expect(updateProjectById).toHaveBeenCalledWith(project.id, {
      configuration,
      framework: 'nextjs',
      isFrameworkDeclared: true,
    });
  });

  it('returns the screenshot and the framework of a new application URL', async () => {
    const capture = { imageUrl: 'https://cdn/app.jpg', framework: 'nuxt' };
    hasNewApplicationUrl.mockReturnValueOnce(true);
    refreshApplicationCapture.mockResolvedValueOnce(capture);

    const send = await push({
      ...configuration,
      editor: { applicationURL: 'https://example.com' },
    });

    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining(capture) })
    );
  });

  it('does not reset visibility when editing other project settings', async () => {
    await push(configuration);
    expect(updateProjectById).toHaveBeenCalledWith(project.id, {
      configuration,
    });
  });
});

describe('updateProjectMembers', () => {
  it('writes the members only, never the masked secrets of the session', async () => {
    updateProjectById.mockClear();
    const request = {
      session: {
        user: { id: 'member' },
        organization: { id: 'organization', membersIds: ['member'] },
        project: {
          ...project,
          configuration: { ai: { apiKey: 'sk-store******1234' } },
          repository: { provider: 'github' },
          environments: [{ id: 'production', isDefault: true }],
        },
      },
      body: { membersIds: [{ userId: 'member', role: 'admin' }] },
    } as unknown as Parameters<typeof updateProjectMembers>[0];

    await updateProjectMembers(request, {
      send: vi.fn(),
    } as unknown as FastifyReply);

    expect(updateProjectById).toHaveBeenCalledExactlyOnceWith(project.id, {
      organizationId: 'organization',
      membersIds: ['member'],
      adminsIds: ['member'],
      viewersIds: [],
    });
  });
});
