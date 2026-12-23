import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import Fastify, { type FastifyInstance } from 'fastify';
import { Types } from 'mongoose';
import type { Session } from '@/types/session.types';
import { databaseRoute, databaseRouter } from '../routes/database.routes';

const job = {
  _id: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
  type: 'translate',
  table: 'post',
  status: 'running',
  processed: 1,
  total: 4,
  failures: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

vi.mock('@services/database/databaseJob.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@services/database/databaseJob.service')
  >()),
  listChangesSince: vi.fn(async () => ({ jobs: [job], migrations: [] })),
  settleInterruptedWork: vi.fn(async () => undefined),
}));

const userId = new Types.ObjectId();
const organizationId = new Types.ObjectId();
const projectId = new Types.ObjectId();

/** Session of a project member holding the given permissions. */
const createSession = (permissions: Session['permissions']): Session =>
  ({
    session: { id: new Types.ObjectId().toHexString() },
    user: { id: userId, email: 'member@example.com' },
    organization: { id: organizationId, membersIds: [userId] },
    project: {
      id: projectId,
      organizationId,
      membersIds: [userId],
      adminsIds: [],
      viewersIds: [userId],
    },
    roles: ['project_user'],
    permissions,
    authType: 'session',
  }) as unknown as Session;

describe('GET /api/database/events', () => {
  let app: FastifyInstance;
  let session: Session | null;

  beforeEach(async () => {
    session = null;
    app = Fastify();
    app.decorateRequest('session', null);
    app.addHook('onRequest', async (request) => {
      request.session = session as typeof request.session;
    });
    await app.register(databaseRouter, { prefix: databaseRoute });
  });

  afterEach(async () => {
    await app.close();
  });

  it('streams the jobs of the environment', async () => {
    session = createSession(['databaseRecord:read']);

    const response = await app.inject({
      method: 'GET',
      url: '/api/database/events',
      payloadAsStream: true,
    });
    const stream = response.stream();
    let text = '';

    for await (const chunk of stream) {
      text += String(chunk);

      if (text.includes('data:')) break;
    }

    stream.destroy();

    expect(response.headers['content-type']).toContain('text/event-stream');

    const event = JSON.parse(
      text.slice(text.indexOf('data:') + 5).split('\n')[0] ?? ''
    );

    expect(event).toMatchObject({
      type: 'job',
      job: { id: job._id.toHexString(), status: 'running', processed: 1 },
    });
  });

  it('answers the error envelope without the read permission', async () => {
    session = createSession([]);

    const response = await app.inject({
      method: 'GET',
      url: '/api/database/events',
    });

    expect(response.statusCode).toBe(403);
  });

  it('never opens the stream of a refused request', async () => {
    session = createSession([]);
    // The answer leaves after an asynchronous hook, as with compression
    app.addHook('onSend', async (_request, _reply, payload) => {
      await new Promise((resolve) => setTimeout(resolve, 5));

      return payload;
    });

    const response = await app.inject({
      method: 'GET',
      url: '/api/database/events',
      payloadAsStream: true,
    });

    response.stream().destroy();

    expect(response.statusCode).toBe(403);
    expect(response.headers['content-type']).not.toContain('text/event-stream');
  });
});
