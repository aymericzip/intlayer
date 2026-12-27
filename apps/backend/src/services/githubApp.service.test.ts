import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

type Link = {
  projectId: string;
  repositoryFullName: string;
  installationId: number;
};

let links: Link[] = [];
let hasUserPushAccess = true;
let installationId: number | null = 7;

vi.mock('@logger', () => ({
  logger: { info: () => {}, warn: () => {}, error: () => {} },
}));
vi.mock('@schemas/githubAppLink.schema', () => ({
  GitHubAppLinkModel: {
    findOne: (filter: Omit<Link, 'installationId'>) => ({
      lean: async () =>
        links.find(
          (link) =>
            link.projectId === filter.projectId &&
            link.repositoryFullName === filter.repositoryFullName
        ) ?? null,
    }),
    updateOne: async (
      { projectId }: { projectId: string },
      { $set }: { $set: Omit<Link, 'projectId'> }
    ) => {
      links = [
        ...links.filter((link) => link.projectId !== projectId),
        { projectId, ...$set },
      ];
    },
  },
}));
vi.mock('./github.service', () => ({
  getGitHubTokenFromUser: async () => 'user-token',
  hasPushAccess: async () => hasUserPushAccess,
}));

const { getGitHubAppToken, linkGitHubApp } =
  await import('./githubApp.service');

const environmentVariables = { ...process.env };
const originalFetch = globalThis.fetch;

const repository = {
  provider: 'github',
  owner: 'Acme',
  repository: 'website',
  branch: 'main',
  url: 'https://github.com/Acme/website',
  configFilePath: 'intlayer.config.ts',
} as const;

const linkProject = () =>
  linkGitHubApp({ projectId: 'project', repository, userId: 'user' });

beforeEach(() => {
  links = [];
  hasUserPushAccess = true;
  installationId = 7;
  process.env.GITHUB_APP_URL = 'http://github-app.test';
  process.env.GITHUB_APP_SERVICE_SECRET = 'secret';
  globalThis.fetch = (async () =>
    installationId === null
      ? new Response(null, { status: 404 })
      : Response.json({ token: 'app-token', installationId })) as typeof fetch;
});

afterEach(() => {
  process.env = { ...environmentVariables };
  globalThis.fetch = originalFetch;
});

describe('getGitHubAppToken', () => {
  it('gives the app token once the project is linked', async () => {
    await linkProject();

    expect(await getGitHubAppToken('project', repository)).toBe('app-token');
  });

  it('gives nothing to a project that only names the repository', async () => {
    expect(await getGitHubAppToken('project', repository)).toBeNull();
  });

  it('gives nothing after the project moved to another repository', async () => {
    await linkProject();

    expect(
      await getGitHubAppToken('project', {
        ...repository,
        repository: 'private',
      })
    ).toBeNull();
  });

  it('gives nothing when the app was installed by a new owner', async () => {
    await linkProject();
    installationId = 8;

    expect(await getGitHubAppToken('project', repository)).toBeNull();
  });

  it('gives nothing when the service is down or not configured', async () => {
    await linkProject();
    globalThis.fetch = (async () => {
      throw new Error('down');
    }) as unknown as typeof fetch;
    expect(await getGitHubAppToken('project', repository)).toBeNull();

    delete process.env.GITHUB_APP_URL;
    expect(await getGitHubAppToken('project', repository)).toBeNull();
  });
});

describe('linkGitHubApp', () => {
  it('refuses a user who cannot push to the repository', async () => {
    hasUserPushAccess = false;
    await linkProject();

    expect(links).toEqual([]);
  });

  it('does not link a repository without the app', async () => {
    installationId = null;
    await linkProject();

    expect(links).toEqual([]);
  });
});

describe('without the GitHub App, as in self-hosting', () => {
  it.each([
    ['nothing', undefined, undefined],
    ['empty values', '', ''],
    ['only the address', 'http://github-app.test', undefined],
    ['only the secret', undefined, 'secret'],
  ])('does nothing with %s set', async (_case, url, secret) => {
    await linkProject();
    const existingLinks = links;
    const requests: unknown[] = [];

    globalThis.fetch = (async (input: unknown) => {
      requests.push(input);
      return new Response(null, { status: 500 });
    }) as typeof fetch;
    delete process.env.GITHUB_APP_URL;
    delete process.env.GITHUB_APP_SERVICE_SECRET;
    if (url !== undefined) process.env.GITHUB_APP_URL = url;
    if (secret !== undefined) process.env.GITHUB_APP_SERVICE_SECRET = secret;

    expect(await getGitHubAppToken('project', repository)).toBeNull();
    await linkGitHubApp({ projectId: 'other', repository, userId: 'user' });

    expect(requests).toEqual([]);
    expect(links).toEqual(existingLinks);
  });
});
