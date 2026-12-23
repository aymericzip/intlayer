import { afterEach, describe, expect, it, mock } from 'bun:test';
import {
  extractIntlayerPackages,
  parseGithubRepository,
  scanRepository,
} from './repository';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('parseGithubRepository', () => {
  it('reads the owner and the repository, without .git or a trailing slash', () => {
    expect(
      parseGithubRepository('https://github.com/aymericzip/intlayer.git')
    ).toEqual({ owner: 'aymericzip', repository: 'intlayer' });
    expect(
      parseGithubRepository('https://github.com/aymericzip/intlayer/')
    ).toEqual({ owner: 'aymericzip', repository: 'intlayer' });
  });

  it('refuses other hosts, paths without a repository and invalid URLs', () => {
    expect(parseGithubRepository('https://gitlab.com/owner/repo')).toBeNull();
    expect(parseGithubRepository('https://github.com/owner')).toBeNull();
    expect(parseGithubRepository('not a url')).toBeNull();
  });
});

describe('extractIntlayerPackages', () => {
  it('keeps the Intlayer packages of every dependency field', () => {
    expect(
      extractIntlayerPackages({
        dependencies: { intlayer: '^8.0.0', react: '^19.0.0' },
        devDependencies: { '@intlayer/swc': '^8.0.0' },
        peerDependencies: { 'next-intlayer': 'workspace:*' },
      })
    ).toEqual({
      intlayer: '^8.0.0',
      '@intlayer/swc': '^8.0.0',
      'next-intlayer': 'latest',
    });
  });

  it('returns nothing for a package.json without Intlayer', () => {
    expect(extractIntlayerPackages({})).toEqual({});
  });
});

describe('scanRepository', () => {
  it('reads the root and nested package.json files', async () => {
    const fetchMock = mock(async (url: string) => {
      if (url.startsWith('https://api.github.com/')) {
        return Response.json({
          tree: [
            { path: 'package.json', type: 'blob' },
            { path: 'apps/web/package.json', type: 'blob' },
            { path: 'node_modules/x/package.json', type: 'blob' },
          ],
        });
      }
      if (url.endsWith('/HEAD/apps/web/package.json')) {
        return Response.json({ dependencies: { 'react-intlayer': '^8.1.0' } });
      }
      return Response.json({ devDependencies: { intlayer: '^8.1.0' } });
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    expect(await scanRepository('https://github.com/owner/repo')).toEqual({
      isValid: true,
      packageDetails: { intlayer: '^8.1.0', 'react-intlayer': '^8.1.0' },
    });
    // node_modules is never read
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('returns null for a private or missing repository', async () => {
    globalThis.fetch = mock(
      async () => new Response('{}', { status: 404 })
    ) as unknown as typeof fetch;

    expect(await scanRepository('https://github.com/owner/private')).toBeNull();
  });
});
