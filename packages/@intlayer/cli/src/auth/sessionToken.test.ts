import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  logoutCliSession,
  readCliSessionToken,
  writeCliSessionToken,
} from './sessionToken';

const request = vi.fn<typeof fetch>();
let configuration: IntlayerConfig;

beforeEach(async () => {
  request.mockReset();
  vi.stubGlobal('fetch', request);
  configuration = {
    system: { tempDir: await mkdtemp(join(tmpdir(), 'cli-session-')) },
    auth: { backendURL: 'https://backend.example' },
  } as IntlayerConfig;
  await writeCliSessionToken(
    configuration,
    'clisession_token',
    new Date(Date.now() + 60_000)
  );
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await rm(configuration.system.tempDir, { recursive: true });
});

describe('logoutCliSession', () => {
  it('revokes the token on its backend', async () => {
    request.mockResolvedValue(Response.json({ success: true, data: null }));
    await logoutCliSession(configuration);

    const [url, options] = request.mock.lastCall!;
    expect(String(url)).toBe('https://backend.example/api/cli-session');
    expect(options?.method).toBe('DELETE');
    expect(new Headers(options?.headers).get('authorization')).toBe(
      'Bearer clisession_token'
    );
    expect(await readCliSessionToken(configuration)).toBeNull();
  });

  it('removes the token when the backend cannot be reached', async () => {
    request.mockRejectedValue(new Error('offline'));
    await logoutCliSession(configuration);

    expect(await readCliSessionToken(configuration)).toBeNull();
  });
});
