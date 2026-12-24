import { describe, expect, it, vi } from 'bun:test';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { waitForSession } from './waitForSession';

const signedInSession = { user: { id: 'user-1' } } as unknown as SessionAPI;

describe('waitForSession', () => {
  it('reads again when the cookie arrives after the verification', async () => {
    const readSession = vi
      .fn<() => Promise<SessionAPI | null>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(signedInSession);

    expect(await waitForSession(readSession, 0)).toBe(true);
    expect(readSession).toHaveBeenCalledTimes(2);
  });

  it('gives up when the link was opened on another device', async () => {
    const readSession = vi.fn(async () => null);

    expect(await waitForSession(readSession, 0)).toBe(false);
    expect(readSession).toHaveBeenCalledTimes(3);
  });
});
