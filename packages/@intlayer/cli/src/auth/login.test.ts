import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';

let tempDir: string;

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: () => ({
    log: { mode: 'disabled' },
    system: { baseDir: tempDir, tempDir },
    studio: { url: 'https://studio.test', backendURL: 'https://back.test' },
  }),
}));
vi.mock('@intlayer/engine/cli', () => ({ logConfigDetails: vi.fn() }));
vi.mock('../utils/getProjectFramework', () => ({
  getProjectFramework: () => 'nextjs',
}));
vi.mock('../utils/openBrowser', () => ({ openBrowser: vi.fn() }));
vi.mock('../utils/detectGitRepository', () => ({
  detectGitRepository: () => null,
}));

const { login } = await import('./login');
const { readCliSessionToken } = await import('./sessionToken');

const readSession = () =>
  readCliSessionToken({ system: { tempDir } } as IntlayerConfig);

/** Answers the login as the Studio page does, and returns the HTTP status. */
const callBack = (port: string, state: string, sessionToken: string) =>
  new Promise<number | undefined>((resolve, reject) => {
    const searchParams = new URLSearchParams({
      sessionToken,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      state,
    });

    http
      .get(`http://localhost:${port}/callback?${searchParams}`, (response) => {
        response.resume();
        resolve(response.statusCode);
      })
      .on('error', reject);
  });

describe('login', () => {
  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'intlayer-login-'));
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('refuses a callback that does not answer the login it started', async () => {
    const { promise: loginUrl, resolve: onLoginUrl } =
      Promise.withResolvers<string>();
    const loginDone = login({ exitAfter: false, onLoginUrl });
    const { searchParams } = new URL(await loginUrl);
    const port = searchParams.get('port')!;

    expect(await callBack(port, '', 'token-of-someone-else')).toBe(400);
    expect(await callBack(port, 'guess', 'token-of-someone-else')).toBe(400);
    expect(await readSession()).toBeNull();

    expect(await callBack(port, searchParams.get('state')!, 'token')).toBe(200);
    await loginDone;
    expect((await readSession())?.token).toBe('token');
  });
});
