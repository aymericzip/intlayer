import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { logger } from '@logger';
import {
  isMailerConfigured,
  parseMailFrom,
  resolveGlobalMailer,
  sendEmail,
} from './email.service';

const { sendResendEmail } = vi.hoisted(() => ({ sendResendEmail: vi.fn() }));

// A class rather than `vi.fn`: `mockReset` would wipe a mocked constructor.
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendResendEmail };
  },
}));

/** Env keys the global mailer reads, snapshotted and restored per test. */
const MAILER_ENV_KEYS = [
  'MAIL_PROVIDER',
  'MAIL_FROM',
  'MAIL_SMTP_HOST',
  'MAIL_SMTP_PORT',
  'MAIL_SMTP_SECURE',
  'MAIL_SMTP_USER',
  'MAIL_SMTP_PASSWORD',
  'RESEND_API_KEY',
] as const;

const originalEnv: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const key of MAILER_ENV_KEYS) {
    originalEnv[key] = process.env[key];
    delete process.env[key];
  }
});

afterEach(() => {
  for (const key of MAILER_ENV_KEYS) {
    if (originalEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = originalEnv[key];
    }
  }
});

describe('parseMailFrom', () => {
  it('returns empty parts for an undefined or blank value', () => {
    expect(parseMailFrom(undefined)).toEqual({});
    expect(parseMailFrom('   ')).toEqual({});
  });

  it('treats a bare address as the email', () => {
    expect(parseMailFrom('no-reply@acme.com')).toEqual({
      fromEmail: 'no-reply@acme.com',
    });
  });

  it('splits a formatted "Name <email>" header', () => {
    expect(parseMailFrom('Acme Team <no-reply@acme.com>')).toEqual({
      fromName: 'Acme Team',
      fromEmail: 'no-reply@acme.com',
    });
  });

  it('omits the name when the header has none', () => {
    expect(parseMailFrom('<no-reply@acme.com>')).toEqual({
      fromEmail: 'no-reply@acme.com',
    });
  });
});

describe('resolveGlobalMailer', () => {
  it('returns null when neither MAIL_PROVIDER nor MAIL_SMTP_HOST is set', () => {
    process.env.RESEND_API_KEY = 're_default';

    expect(resolveGlobalMailer()).toBeNull();
  });

  it('returns null for an unrecognized MAIL_PROVIDER', () => {
    process.env.MAIL_PROVIDER = 'sendgrid';
    process.env.MAIL_SMTP_HOST = 'smtp.acme.com';

    expect(resolveGlobalMailer()).toBeNull();
  });

  it('infers SMTP from MAIL_SMTP_HOST when MAIL_PROVIDER is unset', () => {
    process.env.MAIL_SMTP_HOST = 'smtp.acme.com';
    process.env.MAIL_SMTP_PORT = '587';
    process.env.RESEND_API_KEY = 're_default';

    expect(resolveGlobalMailer()).toMatchObject({
      isActive: true,
      provider: 'smtp',
      smtp: { host: 'smtp.acme.com', port: 587 },
    });
  });

  it('ignores a blank MAIL_SMTP_HOST', () => {
    process.env.MAIL_SMTP_HOST = '   ';

    expect(resolveGlobalMailer()).toBeNull();
  });

  it('lets an explicit MAIL_PROVIDER=resend override a configured SMTP host', () => {
    process.env.MAIL_PROVIDER = 'resend';
    process.env.MAIL_SMTP_HOST = 'smtp.acme.com';
    process.env.RESEND_API_KEY = 're_default';

    expect(resolveGlobalMailer()).toMatchObject({
      provider: 'resend',
      resend: { apiKey: 're_default' },
    });
  });

  it('builds an active SMTP config from env vars', () => {
    process.env.MAIL_PROVIDER = 'smtp';
    process.env.MAIL_FROM = 'Acme <no-reply@acme.com>';
    process.env.MAIL_SMTP_HOST = 'smtp-relay';
    process.env.MAIL_SMTP_PORT = '2525';
    process.env.MAIL_SMTP_SECURE = 'true';
    process.env.MAIL_SMTP_USER = 'relay-user';
    process.env.MAIL_SMTP_PASSWORD = 'relay-pass';

    expect(resolveGlobalMailer()).toEqual({
      isActive: true,
      provider: 'smtp',
      fromName: 'Acme',
      fromEmail: 'no-reply@acme.com',
      smtp: {
        host: 'smtp-relay',
        port: 2525,
        secure: true,
        user: 'relay-user',
        password: 'relay-pass',
      },
    });
  });

  it('defaults SMTP secure to false and leaves an unset port undefined', () => {
    process.env.MAIL_PROVIDER = 'smtp';
    process.env.MAIL_SMTP_HOST = 'smtp-relay';

    const config = resolveGlobalMailer();

    expect(config?.smtp?.secure).toBe(false);
    expect(config?.smtp?.port).toBeUndefined();
  });

  it('is case-insensitive and trims MAIL_PROVIDER', () => {
    process.env.MAIL_PROVIDER = '  SMTP ';
    process.env.MAIL_SMTP_HOST = 'smtp-relay';

    expect(resolveGlobalMailer()?.provider).toBe('smtp');
  });

  it('selects Resend from MAIL_FROM alone so its sender is used', () => {
    process.env.MAIL_FROM = 'Acme <no-reply@acme.com>';
    process.env.RESEND_API_KEY = 're_live_key';

    expect(resolveGlobalMailer()).toEqual({
      isActive: true,
      provider: 'resend',
      fromName: 'Acme',
      fromEmail: 'no-reply@acme.com',
      resend: { apiKey: 're_live_key' },
    });
  });

  it('builds an active Resend config from env vars', () => {
    process.env.MAIL_PROVIDER = 'resend';
    process.env.MAIL_FROM = 'no-reply@acme.com';
    process.env.RESEND_API_KEY = 're_live_key';

    expect(resolveGlobalMailer()).toEqual({
      isActive: true,
      provider: 'resend',
      fromName: undefined,
      fromEmail: 'no-reply@acme.com',
      resend: { apiKey: 're_live_key' },
    });
  });
});

describe('isMailerConfigured', () => {
  it('is false when no mailer env var is set', () => {
    expect(isMailerConfigured()).toBe(false);
  });

  it('is true with the default RESEND_API_KEY', () => {
    process.env.RESEND_API_KEY = 're_default';

    expect(isMailerConfigured()).toBe(true);
  });

  it('is true with an SMTP host', () => {
    process.env.MAIL_SMTP_HOST = 'smtp.acme.com';

    expect(isMailerConfigured()).toBe(true);
  });

  it('is false when MAIL_PROVIDER=smtp has no host', () => {
    process.env.MAIL_PROVIDER = 'smtp';
    process.env.RESEND_API_KEY = 're_default';

    expect(isMailerConfigured()).toBe(false);
  });

  it('is false with a sender but no Resend key', () => {
    process.env.MAIL_FROM = 'no-reply@acme.com';

    expect(isMailerConfigured()).toBe(false);
  });
});

describe('sendEmail', () => {
  const sendValidationEmail = () =>
    sendEmail({
      type: 'validate',
      to: 'user@acme.com',
      username: 'user',
      validationLink: 'https://app.acme.com/verify',
    });

  it('logs a configuration error and skips Resend when no mailer is set', async () => {
    const errorSpy = vi.spyOn(logger, 'error').mockReturnValue(logger);

    await sendValidationEmail();

    expect(sendResendEmail).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('no mailer configured')
    );
  });

  it('reports a send refused by Resend as a failure', async () => {
    process.env.RESEND_API_KEY = 're_default';
    sendResendEmail.mockResolvedValue({
      data: null,
      error: { message: 'The intlayer.org domain is not verified' },
    });
    const errorSpy = vi.spyOn(logger, 'error').mockReturnValue(logger);
    const infoSpy = vi.spyOn(logger, 'info').mockReturnValue(logger);

    await sendValidationEmail();

    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('The intlayer.org domain is not verified')
    );
    expect(infoSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('Email sent')
    );
  });

  it('logs a delivered email when Resend accepts it', async () => {
    process.env.RESEND_API_KEY = 're_default';
    sendResendEmail.mockResolvedValue({ data: { id: 'email_1' }, error: null });
    const infoSpy = vi.spyOn(logger, 'info').mockReturnValue(logger);

    await sendValidationEmail();

    expect(sendResendEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'user@acme.com' })
    );
    expect(infoSpy).toHaveBeenCalledWith(
      'Email sent validate to user@acme.com'
    );
  });
});
