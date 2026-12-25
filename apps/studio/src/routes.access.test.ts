import { describe, expect, it, mock } from 'bun:test';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { QueryClient } from '@tanstack/react-query';
import { createMemoryHistory, createRouter } from '@tanstack/react-router';
import { createRequestHandler } from '@tanstack/react-router/ssr/server';

let backendSession: SessionAPI | null = null;
let backendError: { status: number } | null = null;

const libs = await import('@intlayer/design-system/libs');

mock.module('@intlayer/design-system/libs', () => ({
  ...libs,
  getAuthAPI: () => ({
    getSession: async () =>
      backendError
        ? { data: null, error: backendError }
        : { data: backendSession },
  }),
}));

const { routeTree } = await import('./routeTree.gen');

const createSession = (session: object): SessionAPI =>
  ({ user: { role: 'user' }, roles: [], ...session }) as unknown as SessionAPI;

const organization = { id: 'organization' };
const project = { id: 'project' };

const SESSIONS = {
  visitor: null,
  user: createSession({}),
  organizationMember: createSession({ organization }),
  projectMember: createSession({ organization, project }),
  admin: createSession({ user: { role: 'admin' }, roles: ['admin'] }),
};

/** Requests `path` and returns the redirection answered, `null` when served. */
const getRedirection = async (
  path: string,
  session: keyof typeof SESSIONS
): Promise<string | null> => {
  backendSession = SESSIONS[session];

  const handleRequest = createRequestHandler({
    request: new Request(`http://localhost${path}`),
    createRouter: () =>
      createRouter({
        routeTree,
        history: createMemoryHistory({ initialEntries: [path] }),
        context: { queryClient: new QueryClient() },
      }),
  });
  const response = await handleRequest(() => new Response());

  return response.headers.get('Location');
};

const PROJECT_PAGES = [
  '/analytics',
  '/assets',
  '/database',
  '/database/posts/schema',
  '/dictionary',
  '/editor',
  '/experiments',
  '/experiments/checkout/setup',
  '/flags',
  '/ide',
  '/scanner',
];

describe('dashboard access', () => {
  for (const path of PROJECT_PAGES) {
    it(`requires a project on ${path}`, async () => {
      expect(await getRedirection(path, 'visitor')).toBe(
        `/auth/login?redirect_url=${encodeURIComponent(path)}`
      );
      expect(await getRedirection(path, 'user')).toBe('/organization');
      expect(await getRedirection(path, 'organizationMember')).toBe(
        '/projects'
      );
      expect(await getRedirection(path, 'projectMember')).toBeNull();
    });
  }

  it('requires an organization on /projects', async () => {
    expect(await getRedirection('/projects', 'user')).toBe('/organization');
    expect(await getRedirection('/fr/projects', 'user')).toBe(
      '/fr/organization'
    );
    expect(await getRedirection('/projects', 'organizationMember')).toBeNull();
  });

  it('opens /organization and /profile without an organization', async () => {
    expect(await getRedirection('/organization', 'user')).toBeNull();
    expect(await getRedirection('/profile', 'user')).toBeNull();
  });

  it('does not send to the login page when the backend is down', async () => {
    backendError = { status: 503 };

    try {
      expect(await getRedirection('/flags', 'projectMember')).toBeNull();
      expect(await getRedirection('/', 'projectMember')).toBeNull();
    } finally {
      backendError = null;
    }
  });

  it('keeps the admin panel to admins', async () => {
    expect(await getRedirection('/admin/users', 'projectMember')).toBe('/');
    expect(await getRedirection('/admin/users', 'admin')).toBeNull();
  });
});
