import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { SessionContext } from '@/types/session.types';

const organizations = [
  { id: 'mine', adminsIds: ['user'], membersIds: ['user'] },
  { id: 'other', adminsIds: ['stranger'], membersIds: ['stranger'] },
];
const createProject = (
  id: string,
  organizationId: string,
  applicationURL: string
) => ({
  id,
  organizationId,
  configuration: { editor: { applicationURL } },
});
const projects = [
  createProject('current', 'mine', 'https://current.com'),
  createProject('sibling', 'mine', 'https://www.example.com'),
  {
    ...createProject('staged', 'mine', 'https://staged.com'),
    environments: [
      {
        id: 'staging',
        configuration: {
          editor: { applicationURL: 'https://my-app.vercel.app' },
        },
      },
    ],
  },
  createProject('foreign', 'other', 'https://example.com'),
];
const findProjects = vi.fn(async () => projects);

vi.mock('@services/project.service', () => ({
  findProjects,
  getProjectById: async (id: string) =>
    projects.find((project) => project.id === id),
}));
vi.mock('@services/organization.service', () => ({
  findOrganizations: async () => organizations,
  getOrganizationById: async (id: string) =>
    organizations.find((organization) => organization.id === id),
}));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const {
  findAnalyticsProjectsByURL,
  getApplicationURLPattern,
  getReadableAnalyticsProject,
} = await import('./analyticsProjectAccess.service');

/** Session whose selected project is `current`. */
const createSession = (session: object = {}) =>
  ({
    user: { id: 'user' },
    organization: organizations[0],
    project: projects[0],
    authType: 'session',
    ...session,
  }) as unknown as SessionContext;

const findIds = async (url: string, session = createSession()) =>
  (await findAnalyticsProjectsByURL(session, url)).map(({ id }) => String(id));

beforeEach(() => findProjects.mockClear());

describe('getApplicationURLPattern', () => {
  const pattern = getApplicationURLPattern('fr.example.com');

  it('matches the domain, its parents and www', () => {
    expect(pattern.test('https://example.com/app')).toBe(true);
    expect(pattern.test('https://www.example.com')).toBe(true);
    expect(pattern.test('http://fr.example.com:8080/')).toBe(true);
  });

  it('rejects other domains', () => {
    expect(pattern.test('https://de.example.com')).toBe(false);
    expect(pattern.test('https://example.com.evil.com')).toBe(false);
    expect(pattern.test('https://evil.com/example.com')).toBe(false);
    expect(pattern.test('https://exampleXcom')).toBe(false);
  });
});

describe('findAnalyticsProjectsByURL', () => {
  it('finds a readable project that is not the selected one', async () => {
    expect(await findIds('https://fr.example.com/pricing')).toEqual([
      'sibling',
    ]);
  });

  it('finds a project from the URL of one of its environments', async () => {
    expect(await findIds('https://my-app.vercel.app/en')).toEqual(['staged']);
    expect(await findIds('https://other.vercel.app')).toEqual([]);
  });

  it('puts the most precise domain first', async () => {
    const parent = createProject('parent', 'mine', 'https://site.dev');
    const exact = createProject('exact', 'mine', 'https://app.site.dev');
    findProjects.mockResolvedValueOnce([parent, exact]);

    expect(await findIds('https://app.site.dev')).toEqual(['exact', 'parent']);
  });

  it('finds nothing for another domain or an invalid URL', async () => {
    expect(await findIds('https://unknown.com')).toEqual([]);
    expect(await findIds('not a url')).toEqual([]);
  });

  it('limits an access key to its own project', async () => {
    const session = createSession({
      authType: 'oauth2',
      permissions: ['analytics:read'],
    });

    expect(await findIds('https://example.com', session)).toEqual([]);
    expect(await findIds('https://current.com', session)).toEqual(['current']);
  });
});

describe('getReadableAnalyticsProject', () => {
  it('refuses the project of another organization', async () => {
    expect(
      (await getReadableAnalyticsProject(createSession(), 'sibling'))
        .id as unknown
    ).toBe('sibling');
    await expect(
      getReadableAnalyticsProject(createSession(), 'foreign')
    ).rejects.toThrow();
  });
});
