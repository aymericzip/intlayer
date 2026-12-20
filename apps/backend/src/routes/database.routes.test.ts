import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import Fastify, { type FastifyInstance } from 'fastify';
import { Types } from 'mongoose';
import type { Session } from '@/types/session.types';
import { databaseRoute, databaseRouter } from './database.routes';

vi.mock('@services/database/databaseTable.service', async (importOriginal) => ({
  ...(await importOriginal<
    typeof import('@services/database/databaseTable.service')
  >()),
  listTableDocuments: vi.fn(async () => []),
}));

const userId = new Types.ObjectId();
const organizationId = new Types.ObjectId();
const projectId = new Types.ObjectId();

/** Session of a project member holding the given permissions. */
const createSession = (
  roles: Session['roles'],
  permissions: Session['permissions']
): Session =>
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
    roles,
    permissions,
    authType: 'session',
  }) as unknown as Session;

describe('database routes', () => {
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

  it('serves GET /api/database/schemas', async () => {
    session = createSession(['project_user'], ['databaseSchema:read']);

    const response = await app.inject({
      method: 'GET',
      url: '/api/database/schemas',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(
      expect.objectContaining({ success: true, data: { tables: [] } })
    );
  });

  it('answers the backend envelope without a session', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/database/schemas',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toEqual(
      expect.objectContaining({ code: 'USER_NOT_DEFINED' })
    );
  });

  it('refuses a permission the session was not granted', async () => {
    session = createSession(['project_reviewer'], ['databaseSchema:read']);

    const response = await app.inject({
      method: 'PUT',
      url: '/api/database/schemas',
      payload: { tables: [] },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json().error).toEqual(
      expect.objectContaining({ code: 'PERMISSION_DENIED' })
    );
  });

  it('matches the static segments before /:table', async () => {
    session = createSession(['project_user'], []);

    const response = await app.inject({
      method: 'POST',
      url: '/api/database/batch',
      payload: { operations: [] },
    });

    expect(response.statusCode).not.toBe(404);
  });
});
