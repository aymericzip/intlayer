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
    auth: { backendURL: 'https://back.test' },
    studio: { url: 'https://studio.test' },
    database: {},
    flags: {},
  }),
}));
vi.mock('@intlayer/engine/cli', () => ({ logConfigDetails: vi.fn() }));
vi.mock('../utils/getProjectFramework', () => ({
  getProjectFramework: () => 'nextjs',
}));
vi.mock('../utils/openBrowser', () => ({ openBrowser: vi.fn() }));

const focusTerminal = vi.fn();
vi.mock('../utils/focusTerminal', () => ({ focusTerminal }));
vi.mock('../utils/detectGitRepository', () => ({
  detectGitRepository: () => null,
}));

const pushProjectConfiguration = vi.fn(async () => ({ data: {} }));
vi.mock('@intlayer/api', () => ({
  getIntlayerAPIProxy: () => ({ project: { pushProjectConfiguration } }),
}));

const { login } = await import('./login');
const { readCliSessionToken } = await import('./sessionToken');

const readSession = () =>
  readCliSessionToken({ system: { tempDir } } as IntlayerConfig);

/** Answers the login as the Studio page does, and returns the HTTP status. */
const callBack = (
  port: string,
  state: string,
  credentials: Record<string, string>
) =>
  new Promise<number | undefined>((resolve, reject) => {
    const searchParams = new URLSearchParams({
      ...credentials,
      state,
    });

    http
      .get(`http://localhost:${port}/callback?${searchParams}`, (response) => {
        response.resume();
        resolve(response.statusCode);
      })
      .on('error', reject);
  });

const getSessionCredentials = (sessionToken: string) => ({
  sessionToken,
  expiresAt: new Date(Date.now() + 60_000).toISOString(),
});

const accessKey = { clientId: 'id', clientSecret: 'secret' };

/** Starts a login and returns what its callback needs. */
const startLogin = async (options: Parameters<typeof login>[0] = {}) => {
  const { promise: loginUrl, resolve: onLoginUrl } =
    Promise.withResolvers<string>();
  const loginDone = login({ ...options, exitAfter: false, onLoginUrl });
  const { searchParams } = new URL(await loginUrl);

  return {
    loginDone,
    port: searchParams.get('port')!,
    state: searchParams.get('state')!,
    features: searchParams.get('features'),
  };
};

describe('login', () => {
  beforeEach(async () => {
    focusTerminal.mockClear();
    tempDir = await mkdtemp(join(tmpdir(), 'intlayer-login-'));
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('refuses a callback that does not answer the login it started', async () => {
    const { loginDone, port, state } = await startLogin();
    const foreignCredentials = getSessionCredentials('token-of-someone-else');

    expect(await callBack(port, '', foreignCredentials)).toBe(400);
    expect(await callBack(port, 'guess', foreignCredentials)).toBe(400);
    expect(await readSession()).toBeNull();
    expect(focusTerminal).not.toHaveBeenCalled();

    expect(await callBack(port, state, getSessionCredentials('token'))).toBe(
      200
    );
    await loginDone;
    expect((await readSession())?.token).toBe('token');
    expect(focusTerminal).toHaveBeenCalledTimes(1);
  });

  it('tells the login page which features the project uses', async () => {
    const { loginDone, port, state, features } = await startLogin();

    expect(features).toBe('database,flags');

    await callBack(port, state, accessKey);
    await loginDone;
  });

  it('shows the sections in use in a project that was just created', async () => {
    const { loginDone, port, state } = await startLogin();

    await callBack(port, state, { ...accessKey, pushConfiguration: 'true' });
    await loginDone;

    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        framework: 'nextjs',
        sidebarSections: expect.objectContaining({
          database: true,
          flags: true,
          analytics: false,
        }),
      })
    );
  });

  it('keeps the browser in front while the access key is to be copied', async () => {
    const { loginDone, port, state } = await startLogin();

    expect(await callBack(port, state, accessKey)).toBe(200);
    await loginDone;
    expect(focusTerminal).not.toHaveBeenCalled();
  });

  it('focuses the terminal when the caller stores the access key', async () => {
    const onCredentials = vi.fn();
    const { loginDone, port, state } = await startLogin({ onCredentials });

    expect(await callBack(port, state, accessKey)).toBe(200);
    await loginDone;
    expect(onCredentials).toHaveBeenCalledWith(accessKey);
    expect(focusTerminal).toHaveBeenCalledTimes(1);
  });
});
