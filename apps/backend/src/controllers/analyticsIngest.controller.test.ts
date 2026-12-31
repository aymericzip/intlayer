import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

process.env.BETTER_AUTH_SECRET = 'test-secret';

const PROJECT_ID = '65f000000000000000000001';
const ingestEvents = vi.fn(async () => {});
let applicationURLs: string[] = [];
const resolveIngestProject = vi.fn(async () => ({
  id: PROJECT_ID,
  applicationURLs,
}));

const resolveVisitorIdentity = vi.fn(async () => ({ profile: 'team' }));

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@services/analytics.service', () => ({
  ingestEvents,
  resolveIngestProject,
}));
vi.mock('@services/analyticsReport.service', () => ({}));
vi.mock('@services/analyticsSetupCheck.service', () => ({}));
vi.mock('@services/analyticsProjectAccess.service', () => ({}));
vi.mock('@services/analyticsIdentity/teamDevice.service', () => ({}));
vi.mock('@services/analyticsIdentity/visitorIdentity.service', () => ({
  resolveVisitorIdentity,
}));
vi.mock('@utils/isBotRequest', () => ({ isBotRequest: () => false }));

const { ingestAnalyticsEvents } = await import('./analytics.controller');
const { createPublicBrowserToken } = await import('./publicToken.controller');
const { signPublicBrowserToken } =
  await import('@utils/crypto/publicBrowserToken');

/** Sends one event and returns how many the endpoint accepted. */
const ingest = async (
  credentials: { token?: string; clientId?: string },
  origin?: string
): Promise<number | undefined> => {
  let accepted: number | undefined;
  const reply = {
    status: () => reply,
    send: (payload: { data?: { accepted: number } }) => {
      accepted = payload.data?.accepted;
      return reply;
    },
  };

  await ingestAnalyticsEvents(
    {
      headers: { origin },
      body: { ...credentials, events: [{ type: 'page_view' }] },
    } as never,
    reply as unknown as FastifyReply
  );

  return accepted;
};

/** Scopes of the token given to an origin. */
const getScopes = async (origin?: string): Promise<string[] | undefined> => {
  let scopes: string[] | undefined;
  const reply = {
    status: () => reply,
    send: (payload: { data?: { scopes: string[] } }) => {
      scopes = payload.data?.scopes;
      return reply;
    },
  };

  await createPublicBrowserToken(
    { headers: { origin }, body: { clientId: 'public_client_id' } } as never,
    reply as unknown as FastifyReply
  );

  return scopes;
};

beforeEach(() => {
  ingestEvents.mockClear();
  resolveVisitorIdentity.mockClear();
  applicationURLs = ['https://example.com', 'https://my-app.vercel.app'];
});

describe('createPublicBrowserToken', () => {
  it('gives every scope to the domains of the environments only', async () => {
    expect(await getScopes('https://example.com')).toContain(
      'analytics:ingest'
    );
    expect(await getScopes('https://fr.example.com')).toContain(
      'analytics:ingest'
    );
    expect(await getScopes('https://my-app.vercel.app')).toContain(
      'analytics:ingest'
    );
    expect(await getScopes('https://evil.com')).toEqual([]);
  });

  it('gives read scopes to local pages and native apps', async () => {
    const readScopes = ['dictionary:read', 'databaseRecord:read'];

    expect(await getScopes('http://localhost:3000')).toEqual(readScopes);
    expect(await getScopes()).toEqual(readScopes);
  });

  it('gives nothing without an application URL', async () => {
    applicationURLs = [];

    expect(await getScopes('https://example.com')).toEqual([]);
    expect(await getScopes()).toEqual([]);
  });
});

describe('ingestAnalyticsEvents', () => {
  const credentials = [
    ['client id', { clientId: 'public_client_id' }],
    ['token', { token: signPublicBrowserToken(PROJECT_ID).token }],
  ] as const;

  for (const [name, credential] of credentials) {
    it(`stores events of the domain of each environment, with a ${name}`, async () => {
      expect(await ingest(credential, 'https://example.com')).toBe(1);
      expect(await ingest(credential, 'https://fr.example.com')).toBe(1);
      expect(await ingest(credential, 'https://my-app.vercel.app')).toBe(1);
      expect(ingestEvents).toHaveBeenCalledTimes(3);
    });

    it(`drops events of any other origin, with a ${name}`, async () => {
      expect(await ingest(credential, 'https://evil.com')).toBe(0);
      expect(await ingest(credential)).toBe(0);
      expect(ingestEvents).not.toHaveBeenCalled();
    });
  }

  it('drops every event without an application URL', async () => {
    applicationURLs = [];

    expect(
      await ingest({ clientId: 'public_client_id' }, 'https://example.com')
    ).toBe(0);
  });

  it('attributes the events to the visitor signed in the token', async () => {
    const visitor = { userHash: 'user-hash', session: { age: '25-34' } };
    const { token } = signPublicBrowserToken(PROJECT_ID, undefined, visitor);
    await ingest({ token }, 'https://example.com');

    expect(ingestEvents.mock.calls[0]?.at(-1)).toMatchObject(visitor);
    expect(resolveVisitorIdentity).not.toHaveBeenCalled();
  });

  it('looks for the team in a batch sent before the token', async () => {
    await ingest({ clientId: 'public_client_id' }, 'https://example.com');

    expect(ingestEvents.mock.calls[0]?.at(-1)).toMatchObject({
      profile: 'team',
    });
  });
});

describe('project served on several domains', () => {
  const credential = { clientId: 'public_client_id' };

  it('records the domain of the visits, and refuses the other sites', async () => {
    applicationURLs = ['https://example.com', 'https://example.cn'];

    expect(await ingest(credential, 'https://www.example.cn')).toBe(1);
    expect(ingestEvents.mock.calls[0]?.at(-1)).toMatchObject({
      domain: 'example.cn',
    });
    expect(await ingest(credential, 'https://example.app')).toBe(0);
    expect(await getScopes('https://example.app')).toEqual([]);
    expect(ingestEvents).toHaveBeenCalledTimes(1);
  });
});
