import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { logger } from '@logger';
import { isAPIError } from 'better-auth/api';
import { assertMailerConfiguredForAuthPath } from './mailerGuard';

const { isMailerConfigured } = vi.hoisted(() => ({
  isMailerConfigured: vi.fn(),
}));

vi.mock('@services/email.service', () => ({ isMailerConfigured }));

beforeEach(() => {
  vi.spyOn(logger, 'error').mockReturnValue(logger);
});

/** Runs the guard and returns what it threw, or `undefined`. */
const captureGuardError = (path: string): unknown => {
  try {
    assertMailerConfiguredForAuthPath(path);
    return undefined;
  } catch (error) {
    return error;
  }
};

describe('assertMailerConfiguredForAuthPath', () => {
  it.each([
    '/sign-up/email',
    '/send-verification-email',
    '/sign-in/magic-link',
    '/request-password-reset',
  ])('refuses %s with MAILER_NOT_CONFIGURED when no mailer is set', (path) => {
    isMailerConfigured.mockReturnValue(false);

    const error = captureGuardError(path);

    expect(isAPIError(error)).toBe(true);
    expect(error).toMatchObject({
      statusCode: 503,
      body: {
        code: 'MAILER_NOT_CONFIGURED',
        message: expect.stringContaining('RESEND_API_KEY'),
      },
    });
  });

  it('lets mailer-dependent paths through once a mailer is configured', () => {
    isMailerConfigured.mockReturnValue(true);

    expect(captureGuardError('/sign-up/email')).toBeUndefined();
  });

  it('never blocks paths that do not send email', () => {
    isMailerConfigured.mockReturnValue(false);

    expect(captureGuardError('/sign-in/email')).toBeUndefined();
    expect(captureGuardError('/get-session')).toBeUndefined();
    expect(isMailerConfigured).not.toHaveBeenCalled();
  });
});
