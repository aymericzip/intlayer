import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { FlagAPI } from '@/types/flag.types';
import {
  listenChangeSSE,
  MAX_SSE_CONNECTIONS_PER_PROJECT,
  type SendDictionaryUpdateArg,
  sendDatabaseUpdate,
  sendDictionaryUpdate,
  sendFlagUpdate,
} from './eventListener.controller';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const openConnections = new Set<() => void>();

type TestSession = {
  projectId?: string;
  environmentId?: string | null;
  permissions?: string[];
  roles?: string[];
  accessKeyId?: string;
  allowedEnvironmentIds?: (string | null)[];
};

const createSession = ({
  projectId = 'project-a',
  environmentId = null,
  permissions = ['dictionary:read', 'flag:read'],
  roles = ['project_user'],
  accessKeyId,
  allowedEnvironmentIds,
}: TestSession = {}) => ({
  user: { id: 'user' },
  project: { id: projectId, membersIds: ['user'], adminsIds: [] },
  session: { activeEnvironmentId: environmentId },
  environment: environmentId ? { isDefault: false } : null,
  roles,
  permissions,
  accessKeyId,
  allowedEnvironmentIds,
});

/** Opens a stream, and records what it receives. */
const connect = async (
  session: ReturnType<typeof createSession> | null = createSession(),
  headers: Record<string, string> = { 'x-intlayer-version': '10.0.0' }
) => {
  const write = vi.fn();
  const hijack = vi.fn();
  const code = vi.fn().mockReturnThis();
  let close = () => {};
  const reply = {
    hijack,
    code,
    status: code,
    send: vi.fn(),
    getHeaders: () => ({}),
    raw: { setHeader: vi.fn(), write, flushHeaders: vi.fn() },
  };
  const request = {
    session,
    headers,
    raw: {
      on: (_event: string, listener: () => void) => {
        close = () => {
          openConnections.delete(close);
          listener();
        };
        openConnections.add(close);
      },
    },
  };

  await listenChangeSSE(
    request as unknown as FastifyRequest,
    reply as unknown as FastifyReply
  );

  return {
    isOpen: hijack.mock.calls.length > 0,
    status: code.mock.calls[0]?.[0] as number | undefined,
    close: () => close(),
    getMessages: async () => {
      // Events are sent on the next tick
      await new Promise((resolve) => setImmediate(resolve));

      return write.mock.calls
        .map(([chunk]) => String(chunk))
        .filter((chunk) => chunk.startsWith('data: '))
        .flatMap((chunk) => JSON.parse(chunk.slice('data: '.length)));
    },
  };
};

const createChange = (
  key: string,
  projectId?: string,
  environmentId?: string,
  content?: unknown
): SendDictionaryUpdateArg =>
  ({
    dictionary: {
      key,
      ...(projectId && { projectIds: [projectId] }),
      environmentId,
      ...(content !== undefined && { content }),
    },
    status: 'UPDATED',
  }) as unknown as SendDictionaryUpdateArg;

afterEach(() => {
  for (const close of openConnections) close();
});

describe('listenChangeSSE', () => {
  it('refuses a request without session', async () => {
    const connection = await connect(null);

    expect(connection).toMatchObject({ isOpen: false, status: 401 });

    sendDictionaryUpdate([createChange('home')]);
    expect(await connection.getMessages()).toEqual([]);
  });

  it('refuses a session that can read neither dictionaries nor flags', async () => {
    const connection = await connect(createSession({ permissions: [] }));

    expect(connection.isOpen).toBe(false);
  });

  it('limits the connections per project, and frees closed ones', async () => {
    const connections = await Promise.all(
      Array.from({ length: MAX_SSE_CONNECTIONS_PER_PROJECT }, () => connect())
    );

    expect(await connect()).toMatchObject({ isOpen: false, status: 429 });
    expect(
      (await connect(createSession({ projectId: 'project-b' }))).isOpen
    ).toBe(true);

    connections[0]?.close();
    expect((await connect()).isOpen).toBe(true);
  });
});

describe('live servers of the plan', () => {
  const liveServer = createSession({ accessKeyId: 'key' });

  it('refuses one more server than the free plan has, until one stops', async () => {
    const connection = await connect(liveServer);

    expect(await connect(liveServer)).toMatchObject({
      isOpen: false,
      status: 429,
    });

    connection.close();
    expect((await connect(liveServer)).isOpen).toBe(true);
  });

  it('counts neither the code editors nor Studio', async () => {
    await connect(liveServer);

    expect((await connect()).isOpen).toBe(true);
    expect(
      (await connect(liveServer, { 'x-intlayer-client': 'editor' })).isOpen
    ).toBe(true);
  });
});

describe('sendDictionaryUpdate', () => {
  it('sends each project its own dictionaries only', async () => {
    const projectA = await connect();
    const projectB = await connect(createSession({ projectId: 'project-b' }));

    sendDictionaryUpdate([
      createChange('a', 'project-a'),
      createChange('b', 'project-b'),
      createChange('without-project'),
    ]);

    expect(await projectA.getMessages()).toMatchObject([
      { data: { key: 'a' } },
    ]);
    expect(await projectB.getMessages()).toMatchObject([
      { data: { key: 'b' } },
    ]);
  });

  it('keeps the changes of an environment inside it', async () => {
    const production = await connect();
    const staging = await connect(createSession({ environmentId: 'staging' }));

    sendDictionaryUpdate([
      createChange('live', 'project-a'),
      createChange('draft', 'project-a', 'staging'),
    ]);

    expect(await production.getMessages()).toMatchObject([
      { data: { key: 'live' } },
    ]);
    expect(await staging.getMessages()).toMatchObject([
      { data: { key: 'draft' } },
    ]);
  });

  it('sends only what the session may read', async () => {
    const flagReader = await connect(
      createSession({ permissions: ['flag:read'] })
    );

    sendDictionaryUpdate([createChange('home', 'project-a')]);
    sendFlagUpdate({
      flags: [{ key: 'beta', projectId: 'project-a' } as unknown as FlagAPI],
      status: 'UPDATED',
    });

    expect(await flagReader.getMessages()).toMatchObject([
      { object: 'FLAG', data: { key: 'beta' } },
    ]);
  });

  it('sends a limited access key the changes of its environments', async () => {
    const accessKey = await connect(
      createSession({
        accessKeyId: 'key',
        allowedEnvironmentIds: ['staging'],
      })
    );

    sendDictionaryUpdate([
      createChange('live', 'project-a'),
      createChange('draft', 'project-a', 'staging'),
    ]);

    expect(await accessKey.getMessages()).toMatchObject([
      { data: { key: 'draft' } },
    ]);
  });

  it('refuses a member in an environment they may not reach', async () => {
    const member = await connect(
      createSession({ allowedEnvironmentIds: ['staging'] })
    );

    expect(member.isOpen).toBe(false);
  });

  it('sends v9 listeners the v9 content syntax', async () => {
    const v10Listener = await connect();
    const v9Listener = await connect(createSession(), {
      'x-intlayer-version': '9.2.0',
    });
    const headerlessListener = await connect(createSession(), {});

    sendDictionaryUpdate([
      createChange('home', 'project-a', undefined, {
        title: { $t: { en: 'Hi' } },
      }),
    ]);

    expect(await v10Listener.getMessages()).toMatchObject([
      { data: { content: { title: { $t: { en: 'Hi' } } } } },
    ]);

    for (const listener of [v9Listener, headerlessListener]) {
      expect(await listener.getMessages()).toMatchObject([
        {
          data: {
            content: {
              title: { nodeType: 'translation', translation: { en: 'Hi' } },
            },
          },
        },
      ]);
    }
  });
});

describe('sendDatabaseUpdate', () => {
  const readsDatabase = createSession({
    permissions: ['databaseRecord:read'],
  });
  const wait = () => new Promise((resolve) => setTimeout(resolve, 30));

  it('sends the first change at once, then groups the next ones', async () => {
    const client = await connect(readsDatabase);
    const send = (tables: string[]) =>
      sendDatabaseUpdate({
        projectId: 'project-a',
        environmentId: null,
        tables,
      });

    send(['blogPost']);
    const first = await client.getMessages();
    send(['comment']);
    send(['comment', 'author']);
    await wait();
    const all = await client.getMessages();
    await wait();

    expect(JSON.stringify(first)).toContain('blogPost');
    expect(JSON.stringify(first)).not.toContain('comment');
    expect(JSON.stringify(all).split('author')).toHaveLength(2);
  });

  it('reaches only the clients that can read the records of this environment', async () => {
    const clients = await Promise.all([
      connect(createSession({ permissions: ['dictionary:read'] })),
      connect(
        createSession({
          projectId: 'project-b',
          permissions: ['databaseRecord:read'],
        })
      ),
      connect(
        createSession({
          environmentId: 'staging',
          permissions: ['databaseRecord:read'],
        })
      ),
      connect(readsDatabase, { 'x-intlayer-version': '9.0.0' }),
    ]);

    sendDatabaseUpdate({
      projectId: 'project-a',
      environmentId: null,
      tables: ['secretTable'],
    });

    for (const client of clients) {
      expect(JSON.stringify(await client.getMessages())).not.toContain(
        'secretTable'
      );
    }
    await wait();
  });
});
