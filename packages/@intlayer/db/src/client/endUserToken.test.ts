import { describe, expect, it, vi } from 'bun:test';
import { createEndUserTokenProvider, readTokenExpiry } from './endUserToken';

/** Unsigned JWT carrying `payload`: the SDK never verifies tokens. */
const createToken = (payload: Record<string, unknown>): string =>
  [{ alg: 'RS256' }, payload]
    .map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
    .concat('signature')
    .join('.');

describe('readTokenExpiry', () => {
  it('reads exp in milliseconds', () => {
    expect(readTokenExpiry(createToken({ sub: 'user_42', exp: 1000 }))).toBe(
      1_000_000
    );
  });

  it('returns undefined for unreadable tokens', () => {
    expect(readTokenExpiry('opaque')).toBeUndefined();
    expect(readTokenExpiry('a.%%%.c')).toBeUndefined();
    expect(readTokenExpiry(createToken({ sub: 'user_42' }))).toBeUndefined();
  });
});

describe('createEndUserTokenProvider', () => {
  it('keeps a token until shortly before its expiry', async () => {
    let now = 0;
    const token = createToken({ exp: 60 });
    const getToken = vi.fn(() => token);
    const provider = createEndUserTokenProvider({ getToken }, () => now);

    expect(await provider.getToken()).toBe(token);
    now = 20_000;
    expect(await provider.getToken()).toBe(token);
    expect(getToken).toHaveBeenCalledTimes(1);

    // Within the 30 s margin before exp: asks again
    now = 40_000;
    await provider.getToken();
    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it('asks again after a reset, and shares concurrent calls', async () => {
    const getToken = vi.fn(async () => createToken({ exp: 3600 }));
    const provider = createEndUserTokenProvider({ getToken }, () => 0);

    await Promise.all([provider.getToken(), provider.getToken()]);
    expect(getToken).toHaveBeenCalledTimes(1);

    provider.reset();
    await provider.getToken();
    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it('never caches a signed-out state or a token without exp', async () => {
    const getToken = vi
      .fn<() => string | null>()
      .mockReturnValueOnce(null)
      .mockReturnValue('opaque');
    const provider = createEndUserTokenProvider({ getToken }, () => 0);

    expect(await provider.getToken()).toBeUndefined();
    expect(await provider.getToken()).toBe('opaque');
    expect(await provider.getToken()).toBe('opaque');
    expect(getToken).toHaveBeenCalledTimes(3);
  });
});
