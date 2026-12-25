import { describe, expect, it } from 'bun:test';
import { resolveStudioAccount } from './resolveStudioAccount';

const credentials = { clientId: 'id', clientSecret: 'secret' };

describe('resolveStudioAccount', () => {
  it('prefers the CLI session over the access key', () => {
    const expiresAt = '2027-01-01T00:00:00.000Z';

    expect(
      resolveStudioAccount({ token: 'token', expiresAt }, credentials)
    ).toEqual({ kind: 'session', expiresAt: new Date(expiresAt) });
  });

  it('needs both parts of an access key', () => {
    expect(resolveStudioAccount(null, credentials).kind).toBe('accessKey');
    expect(resolveStudioAccount(null, { clientId: 'id' }).kind).toBe(
      'disconnected'
    );
  });
});
