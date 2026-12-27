import { generateKeyPairSync } from 'node:crypto';
import type { GitHubAppConfig } from '../config';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
});

export const appPublicKey = publicKey;

export const testConfig: GitHubAppConfig = {
  port: 0,
  appId: '42',
  privateKey,
  webhookSecret: 'webhook-secret',
  serviceSecret: 'service-secret-of-at-least-32-characters',
};

type RecordedRequest = { route: string; body: Record<string, unknown> };

export type FakeGitHubOptions = {
  /** Content of the default branch, by path. */
  files?: Record<string, string>;
  hasPreviousPullRequest?: boolean;
  isInstalled?: boolean;
  isSuspended?: boolean;
  /** The setup branch was left by a deleted pull request. */
  hasSetupBranch?: boolean;
  isFork?: boolean;
  isArchived?: boolean;
};

const REPOSITORY_ROUTE = '/repos/acme/website';

/** Replaces `fetch` with the endpoints of GitHub for `acme/website`. */
export const mockGitHub = ({
  files = {},
  hasPreviousPullRequest = false,
  isInstalled = true,
  isSuspended = false,
  hasSetupBranch = false,
  isFork = false,
  isArchived = false,
}: FakeGitHubOptions = {}): RecordedRequest[] => {
  const requests: RecordedRequest[] = [];

  const answer = (route: string): [status: number, body: unknown] => {
    const contentPrefix = `GET ${REPOSITORY_ROUTE}/contents/`;

    if (route.startsWith(contentPrefix)) {
      const path = decodeURIComponent(route.slice(contentPrefix.length));
      const content = Buffer.from(files[path] ?? '').toString('base64');

      return [200, { content }];
    }

    switch (route) {
      case `GET ${REPOSITORY_ROUTE}/installation`:
        return isInstalled
          ? [200, { id: 7, suspended_at: isSuspended ? '2026-01-01' : null }]
          : [404, { message: 'Not Found' }];
      case 'POST /app/installations/7/access_tokens':
        return [
          201,
          { token: 'installation-token', expires_at: '2026-12-27T13:00:00Z' },
        ];
      case `GET ${REPOSITORY_ROUTE}`:
        return [
          200,
          { default_branch: 'main', fork: isFork, archived: isArchived },
        ];
      case `GET ${REPOSITORY_ROUTE}/git/ref/heads/main`:
        return [200, { object: { sha: 'head' } }];
      case `GET ${REPOSITORY_ROUTE}/git/trees/head`:
        return [
          200,
          { tree: Object.keys(files).map((path) => ({ path, type: 'blob' })) },
        ];
      case `GET ${REPOSITORY_ROUTE}/pulls`:
        return [200, hasPreviousPullRequest ? [{ number: 1 }] : []];
      case `GET ${REPOSITORY_ROUTE}/git/commits/head`:
        return [200, { tree: { sha: 'head-tree' } }];
      case `POST ${REPOSITORY_ROUTE}/git/trees`:
        return [201, { sha: 'new-tree' }];
      case `POST ${REPOSITORY_ROUTE}/git/commits`:
        return [201, { sha: 'new-commit' }];
      case `POST ${REPOSITORY_ROUTE}/git/refs`:
        return hasSetupBranch
          ? [422, { message: 'Reference already exists' }]
          : [201, {}];
      case `PATCH ${REPOSITORY_ROUTE}/git/refs/heads/intlayer/setup-ci`:
        return [200, {}];
      case `POST ${REPOSITORY_ROUTE}/pulls`:
        return [201, { html_url: 'https://github.com/acme/website/pull/1' }];
      default:
        return [500, { message: `Unexpected request: ${route}` }];
    }
  };

  globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
    const { pathname } = new URL(String(input));
    const route = `${init?.method ?? 'GET'} ${decodeURIComponent(pathname)}`;

    requests.push({
      route,
      body: init?.body ? JSON.parse(String(init.body)) : {},
    });

    const [status, body] = answer(route);

    return Response.json(body, { status });
  }) as typeof fetch;

  return requests;
};
