import {
  type AccessKeyNotificationKind,
  createAccessKeyNotificationEmail,
  getAccessKeyNotificationSubject,
} from '@emails/AccessKeyNotificationEmail';
import { AffiliateActivatedEmail } from '@emails/AffiliateActivatedEmail';
import { AffiliateConversionEmail } from '@emails/AffiliateConversionEmail';
import { AffiliateInvitationEmail } from '@emails/AffiliateInvitationEmail';
import { AffiliateWelcomeEmail } from '@emails/AffiliateWelcomeEmail';
import { BlogCommentSubmittedEmail } from '@emails/BlogCommentSubmittedEmail';
import { type EmailLocale, emailLocales } from '@emails/components/emailCopy';
import {
  createDatabaseStorageQuotaEmail,
  getDatabaseStorageQuotaSubject,
} from '@emails/DatabaseStorageQuotaEmail';
import {
  createInviteUserEmail,
  getInviteUserSubject,
} from '@emails/InviteUserEmail';
import {
  createMagicLinkEmail,
  getMagicLinkSubject,
} from '@emails/MagicLinkEmail';
import {
  createMissionRequestedClientEmail,
  getMissionRequestedClientSubject,
} from '@emails/MissionRequestedClientEmail';
import {
  createMissionRequestedReviewerEmail,
  getMissionRequestedReviewerSubject,
} from '@emails/MissionRequestedReviewerEmail';
import {
  createOAuthTokenCreatedEmail,
  getOAuthTokenCreatedSubject,
} from '@emails/OAuthTokenCreatedEmail';
import {
  createOrganizationInactivityEmail,
  getOrganizationInactivitySubject,
} from '@emails/OrganizationInactivityEmail';
import {
  createPasswordChangeConfirmationEmail,
  getPasswordChangeConfirmationSubject,
} from '@emails/PasswordChangeConfirmation';
import {
  createResetPasswordEmail,
  getResetPasswordSubject,
} from '@emails/ResetUserPassword';
import { createReviewerApplicationEmail } from '@emails/ReviewerApplicationEmail';
import {
  createReviewerApprovedEmail,
  getReviewerApprovedSubject,
} from '@emails/ReviewerApprovedEmail';
import { ReviewerContactEmail } from '@emails/ReviewerContactEmail';
import { ShowcaseProjectSubmittedEmail } from '@emails/ShowcaseProjectSubmittedEmail';
import {
  createSubscriptionPaymentCancellationEmail,
  getSubscriptionPaymentCancellationSubject,
} from '@emails/SubscriptionPaymentCancellation';
import {
  createSubscriptionPaymentErrorEmail,
  getSubscriptionPaymentErrorSubject,
} from '@emails/SubscriptionPaymentError';
import {
  createSubscriptionPaymentSuccessEmail,
  getSubscriptionPaymentSuccessSubject,
} from '@emails/SubscriptionPaymentSuccess';
import {
  createValidateUserEmail,
  getValidateUserSubject,
} from '@emails/ValidateUserEmail';
import { createWelcomeEmail, getWelcomeSubject } from '@emails/Welcome';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import * as organizationService from '@services/organization.service';
import { decryptSecret } from '@utils/crypto/encryption';
import { ensureMongoDocumentToObject } from '@utils/ensureMongoDocumentToObject';
import { t } from 'fastify-intlayer';
import nodemailer from 'nodemailer';
import type { ComponentProps, JSX, ReactElement } from 'react';
import { render } from 'react-email';
import { Resend } from 'resend';
import type {
  Organization,
  OrganizationMailerConfig,
} from '@/types/organization.types';

type EmailComponentsType = (...props: any) => JSX.Element;
type EmailComponents = {
  [key: string]: {
    template: EmailComponentsType;
    subject: string;
  };
};

/** Template and localized subject of an access key lifecycle email. */
const getAccessKeyNotificationComponent = (
  kind: AccessKeyNotificationKind,
  locale?: Locale
) => ({
  template: createAccessKeyNotificationEmail(kind, locale),
  subject: getAccessKeyNotificationSubject(kind, locale),
});

/** Each email locale mapped to itself, for `t` to pick the one to use. */
const emailLocaleMap = Object.fromEntries(
  emailLocales.map((emailLocale) => [emailLocale, emailLocale])
) as Record<EmailLocale, EmailLocale>;

/**
 * Locale of the transactional emails: the closest translation to the given
 * locale, or to the one of the current request without any.
 *
 * @param locale - The recipient locale.
 */
const resolveEmailLocale = (locale?: Locale): EmailLocale =>
  t<EmailLocale>(emailLocaleMap, locale) ?? 'en';

const getEmailComponents = (locale?: Locale) => {
  const emailLocale = resolveEmailLocale(locale);

  return {
    accessKeyExpiringSoon: getAccessKeyNotificationComponent(
      'expiringSoon',
      locale
    ),
    accessKeyExpired: getAccessKeyNotificationComponent('expired', locale),
    accessKeyDeleted: getAccessKeyNotificationComponent('deleted', locale),
    organizationInactivity: {
      template: createOrganizationInactivityEmail(locale),
      subject: getOrganizationInactivitySubject(locale),
    },
    databaseStorageWarning: {
      template: createDatabaseStorageQuotaEmail('warning', locale),
      subject: getDatabaseStorageQuotaSubject('warning', locale),
    },
    databaseStorageReached: {
      template: createDatabaseStorageQuotaEmail('reached', locale),
      subject: getDatabaseStorageQuotaSubject('reached', locale),
    },
    affiliateInvitation: {
      template: AffiliateInvitationEmail,
      subject: "You've been invited to the Intlayer Affiliate Program",
    },
    affiliateWelcome: {
      template: AffiliateWelcomeEmail,
      subject:
        'Welcome to the Intlayer Affiliate Program — complete your setup',
    },
    affiliateConversion: {
      template: AffiliateConversionEmail,
      subject: 'New referral conversion — you earned a commission!',
    },
    affiliateActivated: {
      template: AffiliateActivatedEmail,
      subject: 'Your Intlayer affiliate account is now active!',
    },
    invite: {
      template: createInviteUserEmail(emailLocale),
      subject: getInviteUserSubject(emailLocale),
    },
    validate: {
      template: createValidateUserEmail(emailLocale),
      subject: getValidateUserSubject(emailLocale),
    },
    resetPassword: {
      template: createResetPasswordEmail(emailLocale),
      subject: getResetPasswordSubject(emailLocale),
    },
    welcome: {
      template: createWelcomeEmail(emailLocale),
      subject: getWelcomeSubject(emailLocale),
    },
    magicLink: {
      template: createMagicLinkEmail(emailLocale),
      subject: getMagicLinkSubject(emailLocale),
    },
    passwordChangeConfirmation: {
      template: createPasswordChangeConfirmationEmail(emailLocale),
      subject: getPasswordChangeConfirmationSubject(emailLocale),
    },
    subscriptionPaymentSuccess: {
      template: createSubscriptionPaymentSuccessEmail(emailLocale),
      subject: getSubscriptionPaymentSuccessSubject(emailLocale),
    },
    subscriptionPaymentCancellation: {
      template: createSubscriptionPaymentCancellationEmail(emailLocale),
      subject: getSubscriptionPaymentCancellationSubject(emailLocale),
    },
    subscriptionPaymentError: {
      template: createSubscriptionPaymentErrorEmail(emailLocale),
      subject: getSubscriptionPaymentErrorSubject(emailLocale),
    },
    oAuthTokenCreated: {
      template: createOAuthTokenCreatedEmail(emailLocale),
      subject: getOAuthTokenCreatedSubject(emailLocale),
    },
    missionRequestedClient: {
      template: createMissionRequestedClientEmail(emailLocale),
      subject: getMissionRequestedClientSubject(emailLocale),
    },
    missionRequestedReviewer: {
      template: createMissionRequestedReviewerEmail(emailLocale),
      subject: getMissionRequestedReviewerSubject(emailLocale),
    },
    reviewerApplication: {
      template: createReviewerApplicationEmail(emailLocale),
      subject: 'New reviewer application on Intlayer',
    },
    reviewerApproved: {
      template: createReviewerApprovedEmail(emailLocale),
      subject: getReviewerApprovedSubject(emailLocale),
    },
    reviewerContactInquiry: {
      template: ReviewerContactEmail,
      subject: 'New message from a client — Intlayer',
    },
    showcaseProjectSubmitted: {
      template: ShowcaseProjectSubmittedEmail,
      subject: 'New showcase project submitted — Intlayer',
    },
    blogCommentSubmitted: {
      template: BlogCommentSubmittedEmail,
      subject: 'New blog comment to review — Intlayer',
    },
  } satisfies EmailComponents;
};

type EmailType = keyof ReturnType<typeof getEmailComponents>;

export type SendEmailProps<T extends EmailType> = {
  type: T;
  to: string;
  subject?: string;
  locale?: Locale;
  /**
   * When provided, the email is sent through this organization's configured
   * mailer (if active). Falls back to the default Intlayer mailer otherwise.
   * Only meaningful for org-scoped emails.
   */
  organizationId?: string | Organization['id'];
} & ComponentProps<ReturnType<typeof getEmailComponents>[T]['template']>;

/** Default sender used when no organization mailer overrides it. */
const DEFAULT_FROM = 'Intlayer <no-reply@intlayer.org>';

/**
 * Builds the `From` header from a mailer configuration.
 *
 * @param mailerConfig - The active organization mailer configuration.
 * @returns A `Name <email>` or bare email string, or the default sender.
 */
const buildFromHeader = (mailerConfig?: OrganizationMailerConfig): string => {
  if (!mailerConfig?.fromEmail) {
    return DEFAULT_FROM;
  }

  return mailerConfig.fromName
    ? `${mailerConfig.fromName} <${mailerConfig.fromEmail}>`
    : mailerConfig.fromEmail;
};

/**
 * Resolves the active mailer configuration for an organization, with secrets
 * decrypted and ready to use.
 *
 * @param organizationId - The organization to resolve the mailer for.
 * @returns The decrypted mailer configuration, or `null` to use the default.
 */
const resolveOrganizationMailer = async (
  organizationId: string | Organization['id']
): Promise<OrganizationMailerConfig | null> => {
  try {
    const organization =
      await organizationService.getOrganizationById(organizationId);

    const mailerConfig = ensureMongoDocumentToObject(organization)
      .mailerConfig as OrganizationMailerConfig | undefined;

    if (!mailerConfig?.isActive) {
      return null;
    }

    return {
      ...mailerConfig,
      resend: mailerConfig.resend?.apiKey
        ? { apiKey: decryptSecret(mailerConfig.resend.apiKey) }
        : mailerConfig.resend,
      smtp: mailerConfig.smtp?.password
        ? {
            ...mailerConfig.smtp,
            password: decryptSecret(mailerConfig.smtp.password),
          }
        : mailerConfig.smtp,
    };
  } catch (error) {
    logger.error(
      `Failed to resolve mailer for organization ${String(organizationId)}: ${
        (error as Error).message
      }`
    );
    return null;
  }
};

/**
 * Parses a `MAIL_FROM` environment value into its name and email parts.
 *
 * Accepts either a bare address (`no-reply@acme.com`) or an RFC 5322 formatted
 * header (`Acme <no-reply@acme.com>`).
 *
 * @param raw - The raw `MAIL_FROM` value, if any.
 * @returns The extracted `fromName`/`fromEmail`, either of which may be absent.
 */
export const parseMailFrom = (
  raw?: string
): { fromName?: string; fromEmail?: string } => {
  const value = raw?.trim();

  if (!value) {
    return {};
  }

  const match = value.match(/^(.*?)\s*<([^<>]+)>$/);

  if (match) {
    const [, name, email] = match;
    return { fromName: name.trim() || undefined, fromEmail: email.trim() };
  }

  return { fromEmail: value };
};

/**
 * Picks the global mailer provider from the environment.
 *
 * An explicit `MAIL_PROVIDER` wins. Without one, a configured `MAIL_SMTP_HOST`
 * selects SMTP, and a `MAIL_FROM` alone selects Resend so its sender is used
 * instead of the Intlayer default; otherwise there is no global mailer.
 *
 * @returns `'smtp'`, `'resend'`, or `null` when nothing (or an unrecognized
 *   `MAIL_PROVIDER`) is configured.
 */
const resolveGlobalMailerProvider = (): 'smtp' | 'resend' | null => {
  const explicitProvider = process.env.MAIL_PROVIDER?.trim().toLowerCase();

  if (explicitProvider === 'smtp' || explicitProvider === 'resend') {
    return explicitProvider;
  }

  if (explicitProvider) {
    return null;
  }

  if (process.env.MAIL_SMTP_HOST?.trim()) {
    return 'smtp';
  }

  return process.env.MAIL_FROM?.trim() ? 'resend' : null;
};

/**
 * Resolves a global mailer from environment variables.
 *
 * Deployments (e.g. self-hosting) can configure a single mailer for *all*
 * transactional emails through env vars — including emails that are not scoped
 * to an organization (password resets, magic links), which would otherwise
 * always fall back to the default Intlayer Resend mailer.
 *
 * Provider selection:
 * - `MAIL_PROVIDER=smtp` → nodemailer using `MAIL_SMTP_HOST` / `MAIL_SMTP_PORT`
 *   / `MAIL_SMTP_SECURE` / `MAIL_SMTP_USER` / `MAIL_SMTP_PASSWORD`.
 * - `MAIL_PROVIDER=resend` → Resend using `RESEND_API_KEY`.
 * - `MAIL_PROVIDER` unset → `smtp` whenever `MAIL_SMTP_HOST` is set, so an SMTP
 *   relay takes over from `RESEND_API_KEY` without any extra switch; else
 *   `resend` when `MAIL_FROM` is set.
 *
 * The sender is taken from `MAIL_FROM`. Env-provided secrets are already
 * plaintext, matching what `sendViaSmtp` and the Resend branch expect.
 *
 * @returns The env-derived mailer configuration, or `null` when no provider is
 *   selected (or `MAIL_PROVIDER` is unrecognized), so the default Intlayer
 *   Resend mailer is used.
 */
export const resolveGlobalMailer = (): OrganizationMailerConfig | null => {
  const provider = resolveGlobalMailerProvider();

  if (!provider) {
    return null;
  }

  const { fromName, fromEmail } = parseMailFrom(process.env.MAIL_FROM);

  if (provider === 'smtp') {
    const parsedPort = Number(process.env.MAIL_SMTP_PORT);

    return {
      isActive: true,
      provider: 'smtp',
      fromName,
      fromEmail,
      smtp: {
        host: process.env.MAIL_SMTP_HOST,
        port: Number.isFinite(parsedPort) ? parsedPort : undefined,
        secure: process.env.MAIL_SMTP_SECURE === 'true',
        user: process.env.MAIL_SMTP_USER,
        password: process.env.MAIL_SMTP_PASSWORD,
      },
    };
  }

  return {
    isActive: true,
    provider: 'resend',
    fromName,
    fromEmail,
    resend: { apiKey: process.env.RESEND_API_KEY },
  };
};

/**
 * Tells whether a resolved mailer configuration can actually deliver mail.
 *
 * @param mailerConfig - The organization or global mailer, or `null` for the
 *   default Intlayer Resend mailer.
 * @returns `true` when an SMTP host or a Resend API key is available.
 */
const hasMailerTransport = (
  mailerConfig: OrganizationMailerConfig | null
): boolean =>
  mailerConfig?.provider === 'smtp'
    ? Boolean(mailerConfig.smtp?.host)
    : Boolean(mailerConfig?.resend?.apiKey ?? process.env.RESEND_API_KEY);

/**
 * Tells whether the deployment can send emails that are not scoped to an
 * organization (sign-up verification, magic links, password resets).
 *
 * @returns `true` when the global env mailer or `RESEND_API_KEY` is usable.
 */
export const isMailerConfigured = (): boolean =>
  hasMailerTransport(resolveGlobalMailer());

/**
 * Sends the email through an organization's SMTP server via nodemailer.
 *
 * @param mailerConfig - The active SMTP mailer configuration.
 * @param params - The rendered email, recipient and subject.
 */
const sendViaSmtp = async (
  mailerConfig: OrganizationMailerConfig,
  { react, to, subject }: { react: ReactElement; to: string; subject: string }
): Promise<void> => {
  const { host, port, secure, user, password } = mailerConfig.smtp ?? {};

  if (!host) {
    throw new Error('SMTP host is not configured');
  }

  const transporter = nodemailer.createTransport({
    host,
    port: port ?? 587,
    secure: secure ?? false,
    auth: user ? { user, pass: password } : undefined,
  });

  const html = await render(react);

  await transporter.sendMail({
    from: buildFromHeader(mailerConfig),
    to,
    subject,
    html,
  });
};

/**
 * Sends a transactional email.
 *
 * Mailer resolution, in order of precedence:
 * 1. The organization's active mailer, when `organizationId` is provided and
 *    that organization has one configured (Resend or SMTP).
 * 2. The global env mailer (`MAIL_SMTP_*` / `MAIL_FROM`, or an explicit
 *    `MAIL_PROVIDER`), which also covers non-org emails such as password
 *    resets and magic links.
 * 3. The default Intlayer Resend mailer (from `RESEND_API_KEY`).
 */
export const sendEmail = async <T extends EmailType>({
  type,
  to,
  subject,
  locale,
  organizationId,
  ...props
}: SendEmailProps<T>) => {
  const emailComponents = getEmailComponents(locale);

  const { template, subject: baseSubject } = emailComponents[type];

  type EmailComponentType = (typeof emailComponents)[T]['template'];

  const EmailComponent: EmailComponentType = template;

  const react = <EmailComponent {...(props as any)} />;
  const resolvedSubject = subject ?? baseSubject;

  const mailerConfig =
    (organizationId ? await resolveOrganizationMailer(organizationId) : null) ??
    resolveGlobalMailer();

  if (!hasMailerTransport(mailerConfig)) {
    logger.error(
      `Failed to send email ${type} to ${to}: no mailer configured. Set RESEND_API_KEY or MAIL_SMTP_HOST.`
    );
    return;
  }

  try {
    if (mailerConfig?.provider === 'smtp') {
      await sendViaSmtp(mailerConfig, {
        react,
        to,
        subject: resolvedSubject,
      });
    } else {
      // Resend — either the organization's key or the default one.
      const apiKey = mailerConfig?.resend?.apiKey ?? process.env.RESEND_API_KEY;
      const resend = new Resend(apiKey);

      // Resend resolves (never throws) on a refused send, e.g. an unverified
      // sender domain: surface it so it is not logged as delivered.
      const { error } = await resend.emails.send({
        from: buildFromHeader(mailerConfig ?? undefined),
        to,
        subject: resolvedSubject,
        react,
      });

      if (error) {
        throw new Error(error.message);
      }
    }

    logger.info(`Email sent ${type} to ${to}`);
  } catch (err) {
    logger.error(
      `Failed to send email ${type} to ${to}: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  }
};
