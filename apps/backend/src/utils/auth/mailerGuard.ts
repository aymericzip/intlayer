import { logger } from '@logger';
import { isMailerConfigured } from '@services/email.service';
import { errorData } from '@utils/errors/errorCodes';
import { APIError } from 'better-auth/api';

/**
 * better-auth endpoints whose whole purpose is to email the user. Without a
 * mailer they would answer success while nothing is delivered.
 */
const MAILER_DEPENDENT_AUTH_PATHS: ReadonlySet<string> = new Set([
  '/sign-up/email',
  '/send-verification-email',
  '/sign-in/magic-link',
  '/request-password-reset',
]);

/**
 * Refuses an email-based auth flow up front when no mailer is configured.
 *
 * Runs as a better-auth `before` hook: sign-up creates the user before
 * emailing, so failing later would leave an unverifiable account behind.
 *
 * @param path - The better-auth endpoint path, e.g. `/sign-up/email`.
 * @throws APIError `503 MAILER_NOT_CONFIGURED` for a mailer-dependent path.
 */
export const assertMailerConfiguredForAuthPath = (path: string): void => {
  if (!MAILER_DEPENDENT_AUTH_PATHS.has(path)) return;
  if (isMailerConfigured()) return;

  const { title, message } = errorData.MAILER_NOT_CONFIGURED;

  logger.error('MAILER_NOT_CONFIGURED', { path });

  // `title` is what the dashboard's global toast shows as its heading
  throw new APIError('SERVICE_UNAVAILABLE', {
    code: 'MAILER_NOT_CONFIGURED',
    title: title.en,
    message: message.en,
  });
};
