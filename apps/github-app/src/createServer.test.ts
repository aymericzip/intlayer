import { afterEach, describe, expect, it } from 'bun:test';
import { createHmac } from 'node:crypto';
import { mockGitHub, testConfig } from './__tests__/fakeGitHub';
import { createServer } from './createServer';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const configuredFiles = {
  'intlayer.config.ts': '',
  'package.json': '{}',
  'bun.lock': '',
};

const FILL_WORKFLOW = '.github/workflows/intlayer-fill.yml';
const TEST_WORKFLOW = '.github/workflows/intlayer-test.yml';

const installationPayload = {
  action: 'created',
  repositories: [{ full_name: 'acme/website' }],
};

const sendWebhook = async (
  event: string,
  payload: object,
  webhookSecret = testConfig.webhookSecret
) => {
  const app = await createServer(testConfig, { isLoggerEnabled: false });
  const body = JSON.stringify(payload);
  const signature = createHmac('sha256', webhookSecret)
    .update(body)
    .digest('hex');

  const response = await app.inject({
    method: 'POST',
    url: '/webhooks/github',
    headers: {
      'content-type': 'application/json',
      'x-github-event': event,
      'x-hub-signature-256': `sha256=${signature}`,
    },
    body,
  });

  // The repositories are set up after the answer
  await Bun.sleep(50);

  return response;
};

const requestToken = async (
  authorization: string | undefined,
  body: object = { owner: 'acme', repository: 'website' }
) => {
  const app = await createServer(testConfig, { isLoggerEnabled: false });

  return app.inject({
    method: 'POST',
    url: '/installation-tokens',
    headers: authorization ? { authorization } : {},
    body,
  });
};

describe('POST /installation-tokens', () => {
  const authorization = `Bearer ${testConfig.serviceSecret}`;

  it.each([undefined, 'Bearer wrong', testConfig.serviceSecret])(
    'refuses the authorization %p',
    async (invalidAuthorization) => {
      const requests = mockGitHub();
      const response = await requestToken(invalidAuthorization);

      expect(response.statusCode).toBe(401);
      expect(requests).toHaveLength(0);
    }
  );

  it('gives a token limited to the repository', async () => {
    const requests = mockGitHub();
    const response = await requestToken(authorization);

    expect(response.json()).toEqual({
      token: 'installation-token',
      expiresAt: '2026-12-27T13:00:00Z',
      installationId: 7,
    });
    expect(requests.at(-1)?.body).toEqual({ repositories: ['website'] });
  });

  it.each([{ isInstalled: false }, { isSuspended: true }])(
    'answers 404 when the app is unavailable: %p',
    async (options) => {
      mockGitHub(options);

      expect((await requestToken(authorization)).statusCode).toBe(404);
    }
  );

  it('refuses a name that is not a repository', async () => {
    mockGitHub();
    const response = await requestToken(authorization, {
      owner: 'acme',
      repository: '../other',
    });

    expect(response.statusCode).toBe(400);
  });
});

describe('POST /webhooks/github', () => {
  it('refuses a delivery signed with another secret', async () => {
    const requests = mockGitHub({ files: configuredFiles });
    const response = await sendWebhook(
      'installation',
      installationPayload,
      'wrong'
    );

    expect(response.statusCode).toBe(401);
    expect(requests).toHaveLength(0);
  });

  it('proposes both workflows on installation', async () => {
    const requests = mockGitHub({ files: configuredFiles });
    const response = await sendWebhook('installation', installationPayload);

    expect(response.statusCode).toBe(202);

    const tree = requests.find(
      ({ route }) => route === 'POST /repos/acme/website/git/trees'
    )?.body.tree as { path: string; content: string }[];

    expect(tree.map(({ path }) => path)).toEqual([
      FILL_WORKFLOW,
      TEST_WORKFLOW,
    ]);
    expect(tree[0]?.content).toContain('bunx intlayer fill');
    expect(requests.at(-1)).toMatchObject({
      route: 'POST /repos/acme/website/pulls',
      body: { head: 'intlayer/setup-ci', base: 'main' },
    });
  });

  it('replaces a leftover setup branch', async () => {
    const requests = mockGitHub({
      files: configuredFiles,
      hasSetupBranch: true,
    });
    await sendWebhook('installation', installationPayload);

    expect(requests.at(-2)?.route).toStartWith('PATCH');
    expect(requests.at(-1)?.route).toBe('POST /repos/acme/website/pulls');
  });

  it.each([
    ['without configuration', { files: { 'package.json': '{}' } }],
    [
      'already configured',
      {
        files: {
          ...configuredFiles,
          [FILL_WORKFLOW]: '',
          [TEST_WORKFLOW]: '',
        },
      },
    ],
    [
      'that closed the pull request',
      { files: configuredFiles, hasPreviousPullRequest: true },
    ],
    ['that is a fork', { files: configuredFiles, isFork: true }],
    ['that is archived', { files: configuredFiles, isArchived: true }],
  ])('writes nothing to a repository %s', async (_case, options) => {
    const requests = mockGitHub(options);
    await sendWebhook('installation', installationPayload);

    expect(
      requests.filter(
        ({ route }) =>
          !route.startsWith('GET') && !route.endsWith('/access_tokens')
      )
    ).toEqual([]);
  });

  it.each([
    ['refs/heads/main', ['apps/web/intlayer.config.ts'], 1],
    ['refs/heads/feature', ['intlayer.config.ts'], 0],
    ['refs/heads/main', ['README.md'], 0],
  ])('handles a push on %s adding %p', async (ref, added, accepted) => {
    mockGitHub({ files: configuredFiles });
    const response = await sendWebhook('push', {
      ref,
      repository: { full_name: 'acme/website', default_branch: 'main' },
      commits: [{ added }],
    });

    expect(response.json()).toEqual({ accepted });
  });
});
