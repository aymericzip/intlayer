import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { logger } from '@logger';
import { isAPIError } from 'better-auth/api';
import { assertOAuthProviderConfiguredForAuthPath } from './oAuthProviderGuard';

beforeEach(() => {
  vi.spyOn(logger, 'error').mockReturnValue(logger);
  vi.stubEnv('GITHUB_CLIENT_ID', '');
  vi.stubEnv('GITHUB_CLIENT_SECRET', '');
  vi.stubEnv('CODEBERG_CLIENT_ID', '');
  vi.stubEnv('CODEBERG_CLIENT_SECRET', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

/** Runs the guard and returns what it threw, or `undefined`. */
const captureGuardError = (path: string, body: unknown): unknown => {
  try {
    assertOAuthProviderConfiguredForAuthPath(path, body);
    return undefined;
  } catch (error) {
    return error;
  }
};

describe('assertOAuthProviderConfiguredForAuthPath', () => {
  it.each(['/sign-in/social', '/link-social'])(
    'refuses %s for an unconfigured provider, naming its variables',
    (path) => {
      const error = captureGuardError(path, { provider: 'github' });

      expect(isAPIError(error)).toBe(true);
      expect(error).toMatchObject({
        statusCode: 503,
        body: {
          code: 'OAUTH_PROVIDER_NOT_CONFIGURED',
          title: 'Sign-in provider not configured',
          message:
            'This instance has no GitHub OAuth application. Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET on the server and restart it.',
        },
      });
    }
  );

  it('reads the generic OAuth provider from `providerId`', () => {
    const error = captureGuardError('/oauth2/link', { providerId: 'codeberg' });

    expect(error).toMatchObject({
      body: {
        code: 'OAUTH_PROVIDER_NOT_CONFIGURED',
        message: expect.stringContaining('CODEBERG_CLIENT_ID'),
      },
    });
  });

  it('refuses a provider missing only its client secret', () => {
    vi.stubEnv('GITHUB_CLIENT_ID', 'client-id');

    const error = captureGuardError('/link-social', { provider: 'github' });

    expect(error).toMatchObject({
      body: { code: 'OAUTH_PROVIDER_NOT_CONFIGURED' },
    });
  });

  it('lets a configured provider through', () => {
    vi.stubEnv('GITHUB_CLIENT_ID', 'client-id');
    vi.stubEnv('GITHUB_CLIENT_SECRET', 'client-secret');

    expect(
      captureGuardError('/link-social', { provider: 'github' })
    ).toBeUndefined();
  });

  it('leaves unknown providers to better-auth', () => {
    expect(
      captureGuardError('/sign-in/social', { provider: 'unknown' })
    ).toBeUndefined();
    expect(
      captureGuardError('/sign-in/social', { provider: 'toString' })
    ).toBeUndefined();
    expect(captureGuardError('/sign-in/social', undefined)).toBeUndefined();
  });

  it('never blocks paths that do not redirect to a provider', () => {
    expect(
      captureGuardError('/sign-in/email', { provider: 'github' })
    ).toBeUndefined();
    expect(captureGuardError('/get-session', undefined)).toBeUndefined();
  });
});
