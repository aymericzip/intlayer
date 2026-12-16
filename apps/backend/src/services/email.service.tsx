import {
  type AccessKeyNotificationKind,
  createAccessKeyNotificationEmail,
  getAccessKeyNotificationSubject,
} from '@emails/AccessKeyNotificationEmail';
import {
  AffiliateActivatedEmailAR,
  AffiliateActivatedEmailDE,
  AffiliateActivatedEmailEN,
  AffiliateActivatedEmailEN_GB,
  AffiliateActivatedEmailES,
  AffiliateActivatedEmailFR,
  AffiliateActivatedEmailHI,
  AffiliateActivatedEmailID,
  AffiliateActivatedEmailIT,
  AffiliateActivatedEmailJA,
  AffiliateActivatedEmailKO,
  AffiliateActivatedEmailPL,
  AffiliateActivatedEmailPT,
  AffiliateActivatedEmailRU,
  AffiliateActivatedEmailTR,
  AffiliateActivatedEmailUK,
  AffiliateActivatedEmailHE_IL,
  AffiliateActivatedEmailVI,
  AffiliateActivatedEmailZH,
} from '@emails/AffiliateActivatedEmail';
import {
  AffiliateConversionEmailAR,
  AffiliateConversionEmailDE,
  AffiliateConversionEmailEN,
  AffiliateConversionEmailEN_GB,
  AffiliateConversionEmailES,
  AffiliateConversionEmailFR,
  AffiliateConversionEmailHI,
  AffiliateConversionEmailID,
  AffiliateConversionEmailIT,
  AffiliateConversionEmailJA,
  AffiliateConversionEmailKO,
  AffiliateConversionEmailPL,
  AffiliateConversionEmailPT,
  AffiliateConversionEmailRU,
  AffiliateConversionEmailTR,
  AffiliateConversionEmailUK,
  AffiliateConversionEmailHE_IL,
  AffiliateConversionEmailVI,
  AffiliateConversionEmailZH,
} from '@emails/AffiliateConversionEmail';
import {
  AffiliateInvitationEmailAR,
  AffiliateInvitationEmailDE,
  AffiliateInvitationEmailEN,
  AffiliateInvitationEmailEN_GB,
  AffiliateInvitationEmailES,
  AffiliateInvitationEmailFR,
  AffiliateInvitationEmailHI,
  AffiliateInvitationEmailID,
  AffiliateInvitationEmailIT,
  AffiliateInvitationEmailJA,
  AffiliateInvitationEmailKO,
  AffiliateInvitationEmailPL,
  AffiliateInvitationEmailPT,
  AffiliateInvitationEmailRU,
  AffiliateInvitationEmailTR,
  AffiliateInvitationEmailUK,
  AffiliateInvitationEmailHE_IL,
  AffiliateInvitationEmailVI,
  AffiliateInvitationEmailZH,
} from '@emails/AffiliateInvitationEmail';
import {
  AffiliateWelcomeEmailAR,
  AffiliateWelcomeEmailDE,
  AffiliateWelcomeEmailEN,
  AffiliateWelcomeEmailEN_GB,
  AffiliateWelcomeEmailES,
  AffiliateWelcomeEmailFR,
  AffiliateWelcomeEmailHI,
  AffiliateWelcomeEmailID,
  AffiliateWelcomeEmailIT,
  AffiliateWelcomeEmailJA,
  AffiliateWelcomeEmailKO,
  AffiliateWelcomeEmailPL,
  AffiliateWelcomeEmailPT,
  AffiliateWelcomeEmailRU,
  AffiliateWelcomeEmailTR,
  AffiliateWelcomeEmailUK,
  AffiliateWelcomeEmailHE_IL,
  AffiliateWelcomeEmailVI,
  AffiliateWelcomeEmailZH,
} from '@emails/AffiliateWelcomeEmail';
import { BlogCommentSubmittedEmailEN } from '@emails/BlogCommentSubmittedEmail';
import {
  createDatabaseStorageQuotaEmail,
  getDatabaseStorageQuotaSubject,
} from '@emails/DatabaseStorageQuotaEmail';
import {
  InviteUserEmailAR,
  InviteUserEmailDE,
  InviteUserEmailEN,
  InviteUserEmailEN_GB,
  InviteUserEmailES,
  InviteUserEmailFR,
  InviteUserEmailHI,
  InviteUserEmailID,
  InviteUserEmailIT,
  InviteUserEmailJA,
  InviteUserEmailKO,
  InviteUserEmailPL,
  InviteUserEmailPT,
  InviteUserEmailRU,
  InviteUserEmailTR,
  InviteUserEmailUK,
  InviteUserEmailHE_IL,
  InviteUserEmailVI,
  InviteUserEmailZH,
} from '@emails/InviteUserEmail';
import {
  MagicLinkEmailAR,
  MagicLinkEmailDE,
  MagicLinkEmailEN,
  MagicLinkEmailEN_GB,
  MagicLinkEmailES,
  MagicLinkEmailFR,
  MagicLinkEmailHI,
  MagicLinkEmailID,
  MagicLinkEmailIT,
  MagicLinkEmailJA,
  MagicLinkEmailKO,
  MagicLinkEmailPL,
  MagicLinkEmailPT,
  MagicLinkEmailRU,
  MagicLinkEmailTR,
  MagicLinkEmailUK,
  MagicLinkEmailHE_IL,
  MagicLinkEmailVI,
  MagicLinkEmailZH,
} from '@emails/MagicLinkEmail';
import {
  MissionRequestedClientEmailAR,
  MissionRequestedClientEmailDE,
  MissionRequestedClientEmailEN,
  MissionRequestedClientEmailEN_GB,
  MissionRequestedClientEmailES,
  MissionRequestedClientEmailFR,
  MissionRequestedClientEmailHI,
  MissionRequestedClientEmailID,
  MissionRequestedClientEmailIT,
  MissionRequestedClientEmailJA,
  MissionRequestedClientEmailKO,
  MissionRequestedClientEmailPL,
  MissionRequestedClientEmailPT,
  MissionRequestedClientEmailRU,
  MissionRequestedClientEmailTR,
  MissionRequestedClientEmailUK,
  MissionRequestedClientEmailHE_IL,
  MissionRequestedClientEmailVI,
  MissionRequestedClientEmailZH,
} from '@emails/MissionRequestedClientEmail';
import {
  MissionRequestedReviewerEmailAR,
  MissionRequestedReviewerEmailDE,
  MissionRequestedReviewerEmailEN,
  MissionRequestedReviewerEmailEN_GB,
  MissionRequestedReviewerEmailES,
  MissionRequestedReviewerEmailFR,
  MissionRequestedReviewerEmailHI,
  MissionRequestedReviewerEmailID,
  MissionRequestedReviewerEmailIT,
  MissionRequestedReviewerEmailJA,
  MissionRequestedReviewerEmailKO,
  MissionRequestedReviewerEmailPL,
  MissionRequestedReviewerEmailPT,
  MissionRequestedReviewerEmailRU,
  MissionRequestedReviewerEmailTR,
  MissionRequestedReviewerEmailUK,
  MissionRequestedReviewerEmailHE_IL,
  MissionRequestedReviewerEmailVI,
  MissionRequestedReviewerEmailZH,
} from '@emails/MissionRequestedReviewerEmail';
import {
  OAuthTokenCreatedEmailAR,
  OAuthTokenCreatedEmailDE,
  OAuthTokenCreatedEmailEN,
  OAuthTokenCreatedEmailEN_GB,
  OAuthTokenCreatedEmailES,
  OAuthTokenCreatedEmailFR,
  OAuthTokenCreatedEmailHI,
  OAuthTokenCreatedEmailID,
  OAuthTokenCreatedEmailIT,
  OAuthTokenCreatedEmailJA,
  OAuthTokenCreatedEmailKO,
  OAuthTokenCreatedEmailPL,
  OAuthTokenCreatedEmailPT,
  OAuthTokenCreatedEmailRU,
  OAuthTokenCreatedEmailTR,
  OAuthTokenCreatedEmailUK,
  OAuthTokenCreatedEmailHE_IL,
  OAuthTokenCreatedEmailVI,
  OAuthTokenCreatedEmailZH,
} from '@emails/OAuthTokenCreatedEmail';
import {
  createOrganizationInactivityEmail,
  getOrganizationInactivitySubject,
} from '@emails/OrganizationInactivityEmail';
import {
  PasswordChangeConfirmationEmailAR,
  PasswordChangeConfirmationEmailDE,
  PasswordChangeConfirmationEmailEN,
  PasswordChangeConfirmationEmailEN_GB,
  PasswordChangeConfirmationEmailES,
  PasswordChangeConfirmationEmailFR,
  PasswordChangeConfirmationEmailHI,
  PasswordChangeConfirmationEmailID,
  PasswordChangeConfirmationEmailIT,
  PasswordChangeConfirmationEmailJA,
  PasswordChangeConfirmationEmailKO,
  PasswordChangeConfirmationEmailPL,
  PasswordChangeConfirmationEmailPT,
  PasswordChangeConfirmationEmailRU,
  PasswordChangeConfirmationEmailTR,
  PasswordChangeConfirmationEmailUK,
  PasswordChangeConfirmationEmailHE_IL,
  PasswordChangeConfirmationEmailVI,
  PasswordChangeConfirmationEmailZH,
} from '@emails/PasswordChangeConfirmation';
import {
  ResetPasswordEmailAR,
  ResetPasswordEmailDE,
  ResetPasswordEmailEN,
  ResetPasswordEmailEN_GB,
  ResetPasswordEmailES,
  ResetPasswordEmailFR,
  ResetPasswordEmailHI,
  ResetPasswordEmailID,
  ResetPasswordEmailIT,
  ResetPasswordEmailJA,
  ResetPasswordEmailKO,
  ResetPasswordEmailPL,
  ResetPasswordEmailPT,
  ResetPasswordEmailRU,
  ResetPasswordEmailTR,
  ResetPasswordEmailUK,
  ResetPasswordEmailHE_IL,
  ResetPasswordEmailVI,
  ResetPasswordEmailZH,
} from '@emails/ResetUserPassword';
import {
  ReviewerApplicationEmailAR,
  ReviewerApplicationEmailDE,
  ReviewerApplicationEmailEN,
  ReviewerApplicationEmailEN_GB,
  ReviewerApplicationEmailES,
  ReviewerApplicationEmailFR,
  ReviewerApplicationEmailHI,
  ReviewerApplicationEmailID,
  ReviewerApplicationEmailIT,
  ReviewerApplicationEmailJA,
  ReviewerApplicationEmailKO,
  ReviewerApplicationEmailPL,
  ReviewerApplicationEmailPT,
  ReviewerApplicationEmailRU,
  ReviewerApplicationEmailTR,
  ReviewerApplicationEmailUK,
  ReviewerApplicationEmailHE_IL,
  ReviewerApplicationEmailVI,
  ReviewerApplicationEmailZH,
} from '@emails/ReviewerApplicationEmail';
import {
  ReviewerApprovedEmailAR,
  ReviewerApprovedEmailDE,
  ReviewerApprovedEmailEN,
  ReviewerApprovedEmailEN_GB,
  ReviewerApprovedEmailES,
  ReviewerApprovedEmailFR,
  ReviewerApprovedEmailHI,
  ReviewerApprovedEmailID,
  ReviewerApprovedEmailIT,
  ReviewerApprovedEmailJA,
  ReviewerApprovedEmailKO,
  ReviewerApprovedEmailPL,
  ReviewerApprovedEmailPT,
  ReviewerApprovedEmailRU,
  ReviewerApprovedEmailTR,
  ReviewerApprovedEmailUK,
  ReviewerApprovedEmailHE_IL,
  ReviewerApprovedEmailVI,
  ReviewerApprovedEmailZH,
} from '@emails/ReviewerApprovedEmail';
import { ReviewerContactEmailEN } from '@emails/ReviewerContactEmail';
import { ShowcaseProjectSubmittedEmailEN } from '@emails/ShowcaseProjectSubmittedEmail';
import {
  SubscriptionPaymentCancellationAR,
  SubscriptionPaymentCancellationDE,
  SubscriptionPaymentCancellationEN,
  SubscriptionPaymentCancellationEN_GB,
  SubscriptionPaymentCancellationES,
  SubscriptionPaymentCancellationFR,
  SubscriptionPaymentCancellationHI,
  SubscriptionPaymentCancellationID,
  SubscriptionPaymentCancellationIT,
  SubscriptionPaymentCancellationJA,
  SubscriptionPaymentCancellationKO,
  SubscriptionPaymentCancellationPL,
  SubscriptionPaymentCancellationPT,
  SubscriptionPaymentCancellationRU,
  SubscriptionPaymentCancellationTR,
  SubscriptionPaymentCancellationUK,
  SubscriptionPaymentCancellationHE_IL,
  SubscriptionPaymentCancellationVI,
  SubscriptionPaymentCancellationZH,
} from '@emails/SubscriptionPaymentCancellation';
import {
  SubscriptionPaymentErrorAR,
  SubscriptionPaymentErrorDE,
  SubscriptionPaymentErrorEN,
  SubscriptionPaymentErrorEN_GB,
  SubscriptionPaymentErrorES,
  SubscriptionPaymentErrorFR,
  SubscriptionPaymentErrorHI,
  SubscriptionPaymentErrorID,
  SubscriptionPaymentErrorIT,
  SubscriptionPaymentErrorJA,
  SubscriptionPaymentErrorKO,
  SubscriptionPaymentErrorPL,
  SubscriptionPaymentErrorPT,
  SubscriptionPaymentErrorRU,
  SubscriptionPaymentErrorTR,
  SubscriptionPaymentErrorUK,
  SubscriptionPaymentErrorHE_IL,
  SubscriptionPaymentErrorVI,
  SubscriptionPaymentErrorZH,
} from '@emails/SubscriptionPaymentError';
import {
  SubscriptionPaymentSuccessAR,
  SubscriptionPaymentSuccessDE,
  SubscriptionPaymentSuccessEN,
  SubscriptionPaymentSuccessEN_GB,
  SubscriptionPaymentSuccessES,
  SubscriptionPaymentSuccessFR,
  SubscriptionPaymentSuccessHI,
  SubscriptionPaymentSuccessID,
  SubscriptionPaymentSuccessIT,
  SubscriptionPaymentSuccessJA,
  SubscriptionPaymentSuccessKO,
  SubscriptionPaymentSuccessPL,
  SubscriptionPaymentSuccessPT,
  SubscriptionPaymentSuccessRU,
  SubscriptionPaymentSuccessTR,
  SubscriptionPaymentSuccessUK,
  SubscriptionPaymentSuccessHE_IL,
  SubscriptionPaymentSuccessVI,
  SubscriptionPaymentSuccessZH,
} from '@emails/SubscriptionPaymentSuccess';
import {
  ValidateUserEmailAR,
  ValidateUserEmailDE,
  ValidateUserEmailEN,
  ValidateUserEmailEN_GB,
  ValidateUserEmailES,
  ValidateUserEmailFR,
  ValidateUserEmailHI,
  ValidateUserEmailID,
  ValidateUserEmailIT,
  ValidateUserEmailJA,
  ValidateUserEmailKO,
  ValidateUserEmailPL,
  ValidateUserEmailPT,
  ValidateUserEmailRU,
  ValidateUserEmailTR,
  ValidateUserEmailUK,
  ValidateUserEmailHE_IL,
  ValidateUserEmailVI,
  ValidateUserEmailZH,
} from '@emails/ValidateUserEmail';
import {
  WelcomeEmailAR,
  WelcomeEmailDE,
  WelcomeEmailEN,
  WelcomeEmailEN_GB,
  WelcomeEmailES,
  WelcomeEmailFR,
  WelcomeEmailHI,
  WelcomeEmailID,
  WelcomeEmailIT,
  WelcomeEmailJA,
  WelcomeEmailKO,
  WelcomeEmailPL,
  WelcomeEmailPT,
  WelcomeEmailRU,
  WelcomeEmailTR,
  WelcomeEmailUK,
  WelcomeEmailHE_IL,
  WelcomeEmailVI,
  WelcomeEmailZH,
} from '@emails/Welcome';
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

const getEmailComponents = (locale?: Locale) =>
  ({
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
      template: t(
        {
          en: AffiliateInvitationEmailEN,
          fr: AffiliateInvitationEmailFR,
          es: AffiliateInvitationEmailES,
          ru: AffiliateInvitationEmailRU,
          ja: AffiliateInvitationEmailJA,
          ko: AffiliateInvitationEmailKO,
          zh: AffiliateInvitationEmailZH,
          de: AffiliateInvitationEmailDE,
          ar: AffiliateInvitationEmailAR,
          it: AffiliateInvitationEmailIT,
          'en-GB': AffiliateInvitationEmailEN_GB,
          pt: AffiliateInvitationEmailPT,
          hi: AffiliateInvitationEmailHI,
          tr: AffiliateInvitationEmailTR,
          pl: AffiliateInvitationEmailPL,
          id: AffiliateInvitationEmailID,
          vi: AffiliateInvitationEmailVI,
          uk: AffiliateInvitationEmailUK,
          'he-IL': AffiliateInvitationEmailHE_IL,
        },
        locale
      ),
      subject: "You've been invited to the Intlayer Affiliate Program",
    },
    affiliateWelcome: {
      template: t(
        {
          en: AffiliateWelcomeEmailEN,
          fr: AffiliateWelcomeEmailFR,
          es: AffiliateWelcomeEmailES,
          ru: AffiliateWelcomeEmailRU,
          ja: AffiliateWelcomeEmailJA,
          ko: AffiliateWelcomeEmailKO,
          zh: AffiliateWelcomeEmailZH,
          de: AffiliateWelcomeEmailDE,
          ar: AffiliateWelcomeEmailAR,
          it: AffiliateWelcomeEmailIT,
          'en-GB': AffiliateWelcomeEmailEN_GB,
          pt: AffiliateWelcomeEmailPT,
          hi: AffiliateWelcomeEmailHI,
          tr: AffiliateWelcomeEmailTR,
          pl: AffiliateWelcomeEmailPL,
          id: AffiliateWelcomeEmailID,
          vi: AffiliateWelcomeEmailVI,
          uk: AffiliateWelcomeEmailUK,
          'he-IL': AffiliateWelcomeEmailHE_IL,
        },
        locale
      ),
      subject:
        'Welcome to the Intlayer Affiliate Program — complete your setup',
    },
    affiliateConversion: {
      template: t(
        {
          en: AffiliateConversionEmailEN,
          fr: AffiliateConversionEmailFR,
          es: AffiliateConversionEmailES,
          ru: AffiliateConversionEmailRU,
          ja: AffiliateConversionEmailJA,
          ko: AffiliateConversionEmailKO,
          zh: AffiliateConversionEmailZH,
          de: AffiliateConversionEmailDE,
          ar: AffiliateConversionEmailAR,
          it: AffiliateConversionEmailIT,
          'en-GB': AffiliateConversionEmailEN_GB,
          pt: AffiliateConversionEmailPT,
          hi: AffiliateConversionEmailHI,
          tr: AffiliateConversionEmailTR,
          pl: AffiliateConversionEmailPL,
          id: AffiliateConversionEmailID,
          vi: AffiliateConversionEmailVI,
          uk: AffiliateConversionEmailUK,
          'he-IL': AffiliateConversionEmailHE_IL,
        },
        locale
      ),
      subject: 'New referral conversion — you earned a commission!',
    },
    affiliateActivated: {
      template: t(
        {
          en: AffiliateActivatedEmailEN,
          fr: AffiliateActivatedEmailFR,
          es: AffiliateActivatedEmailES,
          ru: AffiliateActivatedEmailRU,
          ja: AffiliateActivatedEmailJA,
          ko: AffiliateActivatedEmailKO,
          zh: AffiliateActivatedEmailZH,
          de: AffiliateActivatedEmailDE,
          ar: AffiliateActivatedEmailAR,
          it: AffiliateActivatedEmailIT,
          'en-GB': AffiliateActivatedEmailEN_GB,
          pt: AffiliateActivatedEmailPT,
          hi: AffiliateActivatedEmailHI,
          tr: AffiliateActivatedEmailTR,
          pl: AffiliateActivatedEmailPL,
          id: AffiliateActivatedEmailID,
          vi: AffiliateActivatedEmailVI,
          uk: AffiliateActivatedEmailUK,
          'he-IL': AffiliateActivatedEmailHE_IL,
        },
        locale
      ),
      subject: 'Your Intlayer affiliate account is now active!',
    },
    invite: {
      template: t(
        {
          en: InviteUserEmailEN,
          fr: InviteUserEmailFR,
          es: InviteUserEmailES,
          ru: InviteUserEmailRU,
          ja: InviteUserEmailJA,
          ko: InviteUserEmailKO,
          zh: InviteUserEmailZH,
          de: InviteUserEmailDE,
          ar: InviteUserEmailAR,
          it: InviteUserEmailIT,
          'en-GB': InviteUserEmailEN_GB,
          pt: InviteUserEmailPT,
          hi: InviteUserEmailHI,
          tr: InviteUserEmailTR,
          pl: InviteUserEmailPL,
          id: InviteUserEmailID,
          vi: InviteUserEmailVI,
          uk: InviteUserEmailUK,
          'he-IL': InviteUserEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'You have been invited to join Intlayer',
          fr: 'Vous êtes invité à rejoindre Intlayer',
          es: 'Has sido invitado a unirte a Intlayer',
          ru: 'Вы были приглашены присоединиться к Intlayer',
          ja: 'Intlayerへの招待が届きました',
          ko: 'Intlayer에 초대되었습니다',
          zh: '您已受邀加入 Intlayer',
          de: 'Sie wurden eingeladen, Intlayer beizutreten',
          ar: 'لقد تم دعوتك للانضمام إلى Intlayer',
          it: 'Sei stato invitato a unirti a Intlayer',
          'en-GB': 'You have been invited to join Intlayer',
          pt: 'Você foi convidado a se juntar ao Intlayer',
          hi: 'आपको Intlayer में शामिल होने के लिए आमंत्रित किया गया है',
          tr: "Intlayer'a katılmanız için davet edildiniz",
          pl: 'Zostałeś zaproszony do dołączenia do Intlayer',
          id: 'Anda telah diundang untuk bergabung dengan Intlayer',
          vi: 'Bạn đã được mời tham gia Intlayer',
          uk: 'Вас запросили приєднатися до Intlayer',
          'he-IL': 'הוזמנתם להצטרף ל-Intlayer',
        },
        locale
      ),
    },
    validate: {
      template: t(
        {
          en: ValidateUserEmailEN,
          fr: ValidateUserEmailFR,
          es: ValidateUserEmailES,
          ru: ValidateUserEmailRU,
          ja: ValidateUserEmailJA,
          ko: ValidateUserEmailKO,
          zh: ValidateUserEmailZH,
          de: ValidateUserEmailDE,
          ar: ValidateUserEmailAR,
          it: ValidateUserEmailIT,
          'en-GB': ValidateUserEmailEN_GB,
          pt: ValidateUserEmailPT,
          hi: ValidateUserEmailHI,
          tr: ValidateUserEmailTR,
          pl: ValidateUserEmailPL,
          id: ValidateUserEmailID,
          vi: ValidateUserEmailVI,
          uk: ValidateUserEmailUK,
          'he-IL': ValidateUserEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Validate your email for Intlayer',
          fr: 'Validez votre email pour Intlayer',
          es: 'Valida tu correo electrónico para Intlayer',
          ru: 'Подтвердите свой адрес электронной почты для Intlayer',
          ja: 'Intlayerのメールアドレスを認証してください',
          ko: 'Intlayer 이메일 주소를 인증해 주세요',
          zh: '验证您的 Intlayer 电子邮件',
          de: 'Bestätigen Sie Ihre E-Mail für Intlayer',
          ar: 'تأكيد بريدك الإلكتروني لـ Intlayer',
          it: 'Conferma la tua email per Intlayer',
          'en-GB': 'Validate your email for Intlayer',
          pt: 'Valide seu e-mail para Intlayer',
          hi: 'Intlayer के लिए अपना ईमेल सत्यापित करें',
          tr: 'Intlayer için e-postanızı doğrulayın',
          pl: 'Zweryfikuj swój e-mail dla Intlayer',
          id: 'Validasi email Anda per Intlayer',
          vi: 'Xác thực email của bạn cho Intlayer',
          uk: 'Підтвердьте свою електронну пошту для Intlayer',
          'he-IL': 'אימות כתובת הדוא״ל שלכם ב-Intlayer',
        },
        locale
      ),
    },
    resetPassword: {
      template: t(
        {
          en: ResetPasswordEmailEN,
          fr: ResetPasswordEmailFR,
          es: ResetPasswordEmailES,
          ru: ResetPasswordEmailRU,
          ja: ResetPasswordEmailJA,
          ko: ResetPasswordEmailKO,
          zh: ResetPasswordEmailZH,
          de: ResetPasswordEmailDE,
          ar: ResetPasswordEmailAR,
          it: ResetPasswordEmailIT,
          'en-GB': ResetPasswordEmailEN_GB,
          pt: ResetPasswordEmailPT,
          hi: ResetPasswordEmailHI,
          tr: ResetPasswordEmailTR,
          pl: ResetPasswordEmailPL,
          id: ResetPasswordEmailID,
          vi: ResetPasswordEmailVI,
          uk: ResetPasswordEmailUK,
          'he-IL': ResetPasswordEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Reset your password for Intlayer',
          fr: 'Réinitialisez votre mot de passe pour Intlayer',
          es: 'Restablece tu contraseña para Intlayer',
          ru: 'Сброс пароля для Intlayer',
          ja: 'Intlayerのパスワードをリセットしてください',
          ko: 'Intlayer 비밀번호를 재설정해 주세요',
          zh: '重置您的 Intlayer 密码',
          de: 'Setzen Sie Ihr Passwort für Intlayer zurück',
          ar: 'إعادة تعيين كلمة المرور لـ Intlayer',
          it: 'Reimposta la tua password per Intlayer',
          'en-GB': 'Reset your password for Intlayer',
          pt: 'Redefina sua senha para Intlayer',
          hi: 'Intlayer के लिए अपना पासवर्ड रीसेट करें',
          tr: 'Intlayer için şifrenizi sıfırlayın',
          pl: 'Zresetuj swoje hasło do Intlayer',
          id: 'Reset kata sandi Anda untuk Intlayer',
          vi: 'Đặt lại mật khẩu của bạn cho Intlayer',
          uk: 'Скидання пароля для Intlayer',
          'he-IL': 'איפוס הסיסמה שלכם ב-Intlayer',
        },
        locale
      ),
    },
    welcome: {
      template: t(
        {
          en: WelcomeEmailEN,
          fr: WelcomeEmailFR,
          es: WelcomeEmailES,
          ru: WelcomeEmailRU,
          ja: WelcomeEmailJA,
          ko: WelcomeEmailKO,
          zh: WelcomeEmailZH,
          de: WelcomeEmailDE,
          ar: WelcomeEmailAR,
          it: WelcomeEmailIT,
          'en-GB': WelcomeEmailEN_GB,
          pt: WelcomeEmailPT,
          hi: WelcomeEmailHI,
          tr: WelcomeEmailTR,
          pl: WelcomeEmailPL,
          id: WelcomeEmailID,
          vi: WelcomeEmailVI,
          uk: WelcomeEmailUK,
          'he-IL': WelcomeEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Welcome to Intlayer!',
          fr: 'Bienvenue chez Intlayer!',
          es: '¡Bienvenido a Intlayer!',
          ru: 'Добро пожаловать в Intlayer!',
          ja: 'Intlayerへようこそ！',
          ko: 'Intlayer에 오신 것을 환영합니다!',
          zh: '欢迎来到 Intlayer！',
          de: 'Willkommen bei Intlayer!',
          ar: 'مرحباً بك في Intlayer!',
          it: 'Benvenuto in Intlayer!',
          'en-GB': 'Welcome to Intlayer!',
          pt: 'Bem-vindo ao Intlayer!',
          hi: 'Intlayer में आपका स्वागत है!',
          tr: "Intlayer'a hoş geldiniz!",
          pl: 'Witaj w Intlayer!',
          id: 'Selamat datang di Intlayer!',
          vi: 'Chào mừng bạn đến với Intlayer!',
          uk: 'Ласкаво просимо до Intlayer!',
          'he-IL': 'ברוכים הבאים ל-Intlayer!',
        },
        locale
      ),
    },
    magicLink: {
      template: t(
        {
          en: MagicLinkEmailEN,
          fr: MagicLinkEmailFR,
          es: MagicLinkEmailES,
          ru: MagicLinkEmailRU,
          ja: MagicLinkEmailJA,
          ko: MagicLinkEmailKO,
          zh: MagicLinkEmailZH,
          de: MagicLinkEmailDE,
          ar: MagicLinkEmailAR,
          it: MagicLinkEmailIT,
          'en-GB': MagicLinkEmailEN_GB,
          pt: MagicLinkEmailPT,
          hi: MagicLinkEmailHI,
          tr: MagicLinkEmailTR,
          pl: MagicLinkEmailPL,
          id: MagicLinkEmailID,
          vi: MagicLinkEmailVI,
          uk: MagicLinkEmailUK,
          'he-IL': MagicLinkEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Sign in to Intlayer',
          fr: 'Connectez-vous à Intlayer',
          es: 'Inicia sesión en Intlayer',
          ru: 'Войти в Intlayer',
          ja: 'Intlayerにサインイン',
          ko: 'Intlayer에 로그인하기',
          zh: '登录到 Intlayer',
          de: 'Bei Intlayer anmelden',
          ar: 'تسجيل الدخول إلى Intlayer',
          it: 'Accedi a Intlayer',
          'en-GB': 'Sign in to Intlayer',
          pt: 'Entrar no Intlayer',
          hi: 'Intlayer में साइन इन करें',
          tr: "Intlayer'a giriş yapın",
          pl: 'Zaloguj się do Intlayer',
          id: 'Masuk ke Intlayer',
          vi: 'Đăng nhập vào Intlayer',
          uk: 'Увійти в Intlayer',
          'he-IL': 'התחברות ל-Intlayer',
        },
        locale
      ),
    },
    passwordChangeConfirmation: {
      template: t(
        {
          en: PasswordChangeConfirmationEmailEN,
          fr: PasswordChangeConfirmationEmailFR,
          es: PasswordChangeConfirmationEmailES,
          ru: PasswordChangeConfirmationEmailRU,
          ja: PasswordChangeConfirmationEmailJA,
          ko: PasswordChangeConfirmationEmailKO,
          zh: PasswordChangeConfirmationEmailZH,
          de: PasswordChangeConfirmationEmailDE,
          ar: PasswordChangeConfirmationEmailAR,
          it: PasswordChangeConfirmationEmailIT,
          'en-GB': PasswordChangeConfirmationEmailEN_GB,
          pt: PasswordChangeConfirmationEmailPT,
          hi: PasswordChangeConfirmationEmailHI,
          tr: PasswordChangeConfirmationEmailTR,
          pl: PasswordChangeConfirmationEmailPL,
          id: PasswordChangeConfirmationEmailID,
          vi: PasswordChangeConfirmationEmailVI,
          uk: PasswordChangeConfirmationEmailUK,
          'he-IL': PasswordChangeConfirmationEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Your Intlayer password has been changed',
          fr: 'Votre mot de passe Intlayer a été modifié',
          es: 'Tu contraseña de Intlayer ha sido cambiada',
          ru: 'Ваш пароль Intlayer был изменен',
          ja: 'Intlayerのパスワードが変更されました',
          ko: 'Intlayer 비밀번호가 변경되었습니다',
          zh: '您的 Intlayer 密码已更改',
          de: 'Ihr Intlayer-Passwort wurde geändert',
          ar: 'تم تغيير كلمة مرور Intlayer الخاصة بك',
          it: 'La tua password Intlayer è stata modificata',
          'en-GB': 'Your Intlayer password has been changed',
          pt: 'Sua senha do Intlayer foi alterada',
          hi: 'आपका Intlayer पासवर्ड बदल दिया गया है',
          tr: 'Intlayer şifreniz değiştirildi',
          pl: 'Twoje hasło do Intlayer zostało zmienione',
          id: 'Kata sandi Intlayer Anda telah diubah',
          vi: 'Mật khẩu Intlayer của bạn đã được thay đổi',
          uk: 'Ваш пароль Intlayer було змінено',
          'he-IL': 'הסיסמה שלכם ב-Intlayer שונתה',
        },
        locale
      ),
    },
    subscriptionPaymentSuccess: {
      template: t(
        {
          en: SubscriptionPaymentSuccessEN,
          fr: SubscriptionPaymentSuccessFR,
          es: SubscriptionPaymentSuccessES,
          ru: SubscriptionPaymentSuccessRU,
          ja: SubscriptionPaymentSuccessJA,
          ko: SubscriptionPaymentSuccessKO,
          zh: SubscriptionPaymentSuccessZH,
          de: SubscriptionPaymentSuccessDE,
          ar: SubscriptionPaymentSuccessAR,
          it: SubscriptionPaymentSuccessIT,
          'en-GB': SubscriptionPaymentSuccessEN_GB,
          pt: SubscriptionPaymentSuccessPT,
          hi: SubscriptionPaymentSuccessHI,
          tr: SubscriptionPaymentSuccessTR,
          pl: SubscriptionPaymentSuccessPL,
          id: SubscriptionPaymentSuccessID,
          vi: SubscriptionPaymentSuccessVI,
          uk: SubscriptionPaymentSuccessUK,
          'he-IL': SubscriptionPaymentSuccessHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Your payment for Intlayer subscription is confirmed',
          fr: "Votre paiement pour l'abonnement Intlayer est confirmé",
          es: 'Tu pago por la suscripción de Intlayer ha sido confirmado',
          ru: 'Ваш платеж за подписку Intlayer подтвержден',
          ja: 'Intlayerサブスクリプションの支払いが確認されました',
          ko: 'Intlayer 구독 결제가 완료되었습니다',
          zh: '您的 Intlayer 订阅付款已确认',
          de: 'Ihre Zahlung für das Intlayer-Abonnement wurde bestätigt',
          ar: 'تم تأكيد دفعك لاشتراك Intlayer',
          it: "Il tuo pagamento per l'abbonamento Intlayer è confermato",
          'en-GB': 'Your payment for Intlayer subscription is confirmed',
          pt: 'Seu pagamento para a assinatura Intlayer está confirmado',
          hi: 'Intlayer सदस्यता के लिए आपका भुगतान पुष्ट हो गया है',
          tr: 'Intlayer aboneliği için ödemeniz onaylandı',
          pl: 'Twoja płatność za subskrypcję Intlayer została potwierdzona',
          id: 'Pembayaran Anda untuk langganan Intlayer telah dikonfirmasi',
          vi: 'Thanh toán cho gói thuê bao Intlayer của bạn đã được xác nhận',
          uk: 'Ваш платіж за підписку Intlayer підтверджено',
          'he-IL': 'התשלום עבור המנוי שלכם ל-Intlayer אושר',
        },
        locale
      ),
    },
    subscriptionPaymentCancellation: {
      template: t(
        {
          en: SubscriptionPaymentCancellationEN,
          fr: SubscriptionPaymentCancellationFR,
          es: SubscriptionPaymentCancellationES,
          ru: SubscriptionPaymentCancellationRU,
          ja: SubscriptionPaymentCancellationJA,
          ko: SubscriptionPaymentCancellationKO,
          zh: SubscriptionPaymentCancellationZH,
          de: SubscriptionPaymentCancellationDE,
          ar: SubscriptionPaymentCancellationAR,
          it: SubscriptionPaymentCancellationIT,
          'en-GB': SubscriptionPaymentCancellationEN_GB,
          pt: SubscriptionPaymentCancellationPT,
          hi: SubscriptionPaymentCancellationHI,
          tr: SubscriptionPaymentCancellationTR,
          pl: SubscriptionPaymentCancellationPL,
          id: SubscriptionPaymentCancellationID,
          vi: SubscriptionPaymentCancellationVI,
          uk: SubscriptionPaymentCancellationUK,
          'he-IL': SubscriptionPaymentCancellationHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Your Intlayer subscription has been canceled',
          fr: 'Votre abonnement Intlayer a été annulé',
          es: 'Tu suscripción de Intlayer ha sido cancelada',
          ru: 'Ваша подписка Intlayer была отменена',
          ja: 'Intlayerサブスクリプションがキャンセルされました',
          ko: 'Intlayer 구독이 취소되었습니다',
          zh: '您的 Intlayer 订阅已取消',
          de: 'Ihr Intlayer-Abonnement wurde gekündigt',
          ar: 'تم إلغاء اشتراك Intlayer الخاص بك',
          it: 'Il tuo abbonamento Intlayer è stato annullato',
          'en-GB': 'Your Intlayer subscription has been cancelled',
          pt: 'Sua assinatura do Intlayer foi cancelada',
          hi: 'आपकी Intlayer सदस्यता रद्द कर दी गई है',
          tr: 'Intlayer aboneliğiniz iptal edildi',
          pl: 'Twoja subskrypcja Intlayer została anulowana',
          id: 'Langganan Intlayer Anda telah dibatalkan',
          vi: 'Gói thuê bao Intlayer của bạn đã bị hủy',
          uk: 'Вашу підписку Intlayer скасовано',
          'he-IL': 'המנוי שלכם ל-Intlayer בוטל',
        },
        locale
      ),
    },
    subscriptionPaymentError: {
      template: t(
        {
          en: SubscriptionPaymentErrorEN,
          fr: SubscriptionPaymentErrorFR,
          es: SubscriptionPaymentErrorES,
          ru: SubscriptionPaymentErrorRU,
          ja: SubscriptionPaymentErrorJA,
          ko: SubscriptionPaymentErrorKO,
          zh: SubscriptionPaymentErrorZH,
          de: SubscriptionPaymentErrorDE,
          ar: SubscriptionPaymentErrorAR,
          it: SubscriptionPaymentErrorIT,
          'en-GB': SubscriptionPaymentErrorEN_GB,
          pt: SubscriptionPaymentErrorPT,
          hi: SubscriptionPaymentErrorHI,
          tr: SubscriptionPaymentErrorTR,
          pl: SubscriptionPaymentErrorPL,
          id: SubscriptionPaymentErrorID,
          vi: SubscriptionPaymentErrorVI,
          uk: SubscriptionPaymentErrorUK,
          'he-IL': SubscriptionPaymentErrorHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'There was an issue with your Intlayer subscription payment',
          fr: "Un problème est survenu avec votre paiement pour l'abonnement Intlayer",
          es: 'Hubo un problema con el pago de tu suscripción de Intlayer',
          ru: 'Возникла проблема с оплатой подписки Intlayer',
          ja: 'Intlayerサブスクリプションの支払いに問題が発生しました',
          ko: 'Intlayer 구독 결제 중 문제가 발생했습니다',
          zh: '您的 Intlayer 订阅付款出现问题',
          de: 'Es gab ein Problem mit Ihrer Intlayer-Abonnementzahlung',
          ar: 'كانت هناك مشكلة في دفع اشتراك Intlayer الخاص بك',
          it: "C'è stato un problema con il pagamento dell'abbonamento Intlayer",
          'en-GB': 'There was an issue with your Intlayer subscription payment',
          pt: 'Houve um problema com o pagamento da sua assinatura Intlayer',
          hi: 'आपकी Intlayer सदस्यता के भुगतान में कोई समस्या थी',
          tr: 'Intlayer abonelik ödemenizde bir sorun oluştu',
          pl: 'Wystąpił problem z płatnością za subskrypcję Intlayer',
          id: 'Terjadi masalah dengan pembayaran langganan Intlayer Anda',
          vi: 'Đã xảy ra vấn đề với việc thanh toán gói thuê bao Intlayer của bạn',
          uk: 'Виникла проблема з оплатою підписки Intlayer',
          'he-IL': 'אירעה בעיה בתשלום המנוי שלכם ל-Intlayer',
        },
        locale
      ),
    },
    oAuthTokenCreated: {
      template: t(
        {
          en: OAuthTokenCreatedEmailEN,
          fr: OAuthTokenCreatedEmailFR,
          es: OAuthTokenCreatedEmailES,
          ru: OAuthTokenCreatedEmailRU,
          ja: OAuthTokenCreatedEmailJA,
          ko: OAuthTokenCreatedEmailKO,
          zh: OAuthTokenCreatedEmailZH,
          de: OAuthTokenCreatedEmailDE,
          ar: OAuthTokenCreatedEmailAR,
          it: OAuthTokenCreatedEmailIT,
          'en-GB': OAuthTokenCreatedEmailEN_GB,
          pt: OAuthTokenCreatedEmailPT,
          hi: OAuthTokenCreatedEmailHI,
          tr: OAuthTokenCreatedEmailTR,
          pl: OAuthTokenCreatedEmailPL,
          id: OAuthTokenCreatedEmailID,
          vi: OAuthTokenCreatedEmailVI,
          uk: OAuthTokenCreatedEmailUK,
          'he-IL': OAuthTokenCreatedEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'A third-party OAuth application has been added to your Intlayer account',
          fr: 'Une application OAuth tierce a été ajoutée à votre compte Intlayer',
          es: 'Una aplicación OAuth de terceros ha sido añadida a tu cuenta de Intlayer',
          ru: 'Стороннее приложение OAuth было добавлено в ваш аккаунт Intlayer',
          ja: 'サードパーティのOAuthアプリケーションがIntlayerアカウントに追加されました',
          ko: '제3자 OAuth 애플리케이션이 Intlayer 계정에 추가되었습니다',
          zh: '一个第三方 OAuth 应用程序已添加到您的 Intlayer 帐户',
          de: 'Eine OAuth-Anwendung eines Drittanbieters wurde Ihrem Intlayer-Konto hinzugefügt',
          ar: 'تمت إضافة تطبيق OAuth لجهة خارجية إلى حساب Intlayer الخاص بك',
          it: "Un'applicazione OAuth di terze parti è stata aggiunta al tuo account Intlayer",
          'en-GB':
            'A third-party OAuth application has been added to your Intlayer account',
          pt: 'Um aplicativo OAuth de terceiros foi adicionado à sua conta do Intlayer',
          hi: 'आपके Intlayer खाते में एक तृतीय-पक्ष OAuth एप्लिकेशन जोड़ा गया है',
          tr: 'Intlayer hesabınıza üçüncü taraf bir OAuth uygulaması eklendi',
          pl: 'Do Twojego konta Intlayer dodano aplikację OAuth innej firmy',
          id: 'Aplikasi OAuth pihak ketiga telah ditambahkan ke akun Intlayer Anda',
          vi: 'Một ứng dụng OAuth của bên thứ ba đã được thêm vào tài khoản Intlayer của bạn',
          uk: 'До вашого облікового запису Intlayer додано сторонній додаток OAuth',
          'he-IL': 'אפליקציית OAuth של צד שלישי נוספה לחשבון Intlayer שלכם',
        },
        locale
      ),
    },
    missionRequestedClient: {
      template: t(
        {
          en: MissionRequestedClientEmailEN,
          fr: MissionRequestedClientEmailFR,
          es: MissionRequestedClientEmailES,
          ru: MissionRequestedClientEmailRU,
          ja: MissionRequestedClientEmailJA,
          ko: MissionRequestedClientEmailKO,
          zh: MissionRequestedClientEmailZH,
          de: MissionRequestedClientEmailDE,
          ar: MissionRequestedClientEmailAR,
          it: MissionRequestedClientEmailIT,
          'en-GB': MissionRequestedClientEmailEN_GB,
          pt: MissionRequestedClientEmailPT,
          hi: MissionRequestedClientEmailHI,
          tr: MissionRequestedClientEmailTR,
          pl: MissionRequestedClientEmailPL,
          id: MissionRequestedClientEmailID,
          vi: MissionRequestedClientEmailVI,
          uk: MissionRequestedClientEmailUK,
          'he-IL': MissionRequestedClientEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Your request has been sent — Intlayer',
          fr: 'Votre demande a été envoyée — Intlayer',
          es: 'Tu solicitud ha sido enviada — Intlayer',
          ru: 'Ваш запрос отправлен — Intlayer',
          ja: 'リクエストが送信されました — Intlayer',
          ko: '요청이 전송되었습니다 — Intlayer',
          zh: '您的请求已发送 — Intlayer',
          de: 'Ihre Anfrage wurde gesendet — Intlayer',
          ar: 'تم إرسال طلبك — Intlayer',
          it: 'La tua richiesta è stata inviata — Intlayer',
          'en-GB': 'Your request has been sent — Intlayer',
          pt: 'Sua solicitação foi enviada — Intlayer',
          hi: 'आपका अनुरोध भेज दिया गया — Intlayer',
          tr: 'İsteğiniz gönderildi — Intlayer',
          pl: 'Twoje zgłoszenie zostało wysłane — Intlayer',
          id: 'Permintaan Anda telah dikirim — Intlayer',
          vi: 'Yêu cầu của bạn đã được gửi — Intlayer',
          uk: 'Ваш запит надіслано — Intlayer',
          'he-IL': 'הבקשה שלכם נשלחה — Intlayer',
        },
        locale
      ),
    },
    missionRequestedReviewer: {
      template: t(
        {
          en: MissionRequestedReviewerEmailEN,
          fr: MissionRequestedReviewerEmailFR,
          es: MissionRequestedReviewerEmailES,
          ru: MissionRequestedReviewerEmailRU,
          ja: MissionRequestedReviewerEmailJA,
          ko: MissionRequestedReviewerEmailKO,
          zh: MissionRequestedReviewerEmailZH,
          de: MissionRequestedReviewerEmailDE,
          ar: MissionRequestedReviewerEmailAR,
          it: MissionRequestedReviewerEmailIT,
          'en-GB': MissionRequestedReviewerEmailEN_GB,
          pt: MissionRequestedReviewerEmailPT,
          hi: MissionRequestedReviewerEmailHI,
          tr: MissionRequestedReviewerEmailTR,
          pl: MissionRequestedReviewerEmailPL,
          id: MissionRequestedReviewerEmailID,
          vi: MissionRequestedReviewerEmailVI,
          uk: MissionRequestedReviewerEmailUK,
          'he-IL': MissionRequestedReviewerEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'You have a new translation request — Intlayer',
          fr: 'Vous avez une nouvelle demande de traduction — Intlayer',
          es: 'Tienes una nueva solicitud de traducción — Intlayer',
          ru: 'У вас новый запрос на перевод — Intlayer',
          ja: '新しい翻訳リクエストがあります — Intlayer',
          ko: '새 번역 요청이 있습니다 — Intlayer',
          zh: '您有一个新的翻译请求 — Intlayer',
          de: 'Sie haben eine neue Übersetzungsanfrage — Intlayer',
          ar: 'لديك طلب ترجمة جديد — Intlayer',
          it: 'Hai una nuova richiesta di traduzione — Intlayer',
          'en-GB': 'You have a new translation request — Intlayer',
          pt: 'Você tem uma nova solicitação de tradução — Intlayer',
          hi: 'आपके पास एक नया अनुवाद अनुरोध है — Intlayer',
          tr: 'Yeni bir çeviri talebiniz var — Intlayer',
          pl: 'Masz nowe zlecenie tłumaczenia — Intlayer',
          id: 'Anda memiliki permintaan terjemahan baru — Intlayer',
          vi: 'Bạn có một yêu cầu dịch thuật mới — Intlayer',
          uk: 'У вас новий запит на переклад — Intlayer',
          'he-IL': 'יש לכם בקשת תרגום חדשה — Intlayer',
        },
        locale
      ),
    },
    reviewerApplication: {
      template: t(
        {
          en: ReviewerApplicationEmailEN,
          fr: ReviewerApplicationEmailFR,
          es: ReviewerApplicationEmailES,
          ru: ReviewerApplicationEmailRU,
          ja: ReviewerApplicationEmailJA,
          ko: ReviewerApplicationEmailKO,
          zh: ReviewerApplicationEmailZH,
          de: ReviewerApplicationEmailDE,
          ar: ReviewerApplicationEmailAR,
          it: ReviewerApplicationEmailIT,
          'en-GB': ReviewerApplicationEmailEN_GB,
          pt: ReviewerApplicationEmailPT,
          hi: ReviewerApplicationEmailHI,
          tr: ReviewerApplicationEmailTR,
          pl: ReviewerApplicationEmailPL,
          id: ReviewerApplicationEmailID,
          vi: ReviewerApplicationEmailVI,
          uk: ReviewerApplicationEmailUK,
          'he-IL': ReviewerApplicationEmailHE_IL,
        },
        locale
      ),
      subject: 'New reviewer application on Intlayer',
    },
    reviewerApproved: {
      template: t(
        {
          en: ReviewerApprovedEmailEN,
          fr: ReviewerApprovedEmailFR,
          es: ReviewerApprovedEmailES,
          ru: ReviewerApprovedEmailRU,
          ja: ReviewerApprovedEmailJA,
          ko: ReviewerApprovedEmailKO,
          zh: ReviewerApprovedEmailZH,
          de: ReviewerApprovedEmailDE,
          ar: ReviewerApprovedEmailAR,
          it: ReviewerApprovedEmailIT,
          'en-GB': ReviewerApprovedEmailEN_GB,
          pt: ReviewerApprovedEmailPT,
          hi: ReviewerApprovedEmailHI,
          tr: ReviewerApprovedEmailTR,
          pl: ReviewerApprovedEmailPL,
          id: ReviewerApprovedEmailID,
          vi: ReviewerApprovedEmailVI,
          uk: ReviewerApprovedEmailUK,
          'he-IL': ReviewerApprovedEmailHE_IL,
        },
        locale
      ),
      subject: t(
        {
          en: 'Your Intlayer reviewer profile has been approved!',
          fr: 'Votre profil traducteur Intlayer a été approuvé !',
          es: '¡Tu perfil de traductor en Intlayer ha sido aprobado!',
          ru: 'Ваш профиль переводчика на Intlayer одобрен!',
          ja: 'Intlayerの翻訳者プロフィールが承認されました！',
          ko: 'Intlayer 번역가 프로필이 승인되었습니다!',
          zh: '您的 Intlayer 译者档案已获批准！',
          de: 'Ihr Intlayer Übersetzer-Profil wurde genehmigt!',
          ar: 'تمت الموافقة على ملف المترجم الخاص بك في Intlayer!',
          it: 'Il tuo profilo traduttore su Intlayer è stato approvato!',
          'en-GB': 'Your Intlayer reviewer profile has been approved!',
          pt: 'Seu perfil de tradutor no Intlayer foi aprovado!',
          hi: 'Intlayer पर आपकी अनुवादक प्रोफ़ाइल को अनुमोदित कर दिया गया है!',
          tr: 'Intlayer çevirmen profiliniz onaylandı!',
          pl: 'Twój profil tłumacza w Intlayer został zatwierdzony!',
          id: 'Profil penerjemah Intlayer Anda telah disetujui!',
          vi: 'Hồ sơ dịch giả Intlayer của bạn đã được phê duyệt!',
          uk: 'Ваш профіль перекладача на Intlayer схвалено!',
          'he-IL': 'פרופיל המתרגם שלכם ב-Intlayer אושר!',
        },
        locale
      ),
    },
    reviewerContactInquiry: {
      template: ReviewerContactEmailEN,
      subject: 'New message from a client — Intlayer',
    },
    showcaseProjectSubmitted: {
      template: ShowcaseProjectSubmittedEmailEN,
      subject: 'New showcase project submitted — Intlayer',
    },
    blogCommentSubmitted: {
      template: BlogCommentSubmittedEmailEN,
      subject: 'New blog comment to review — Intlayer',
    },
  }) satisfies EmailComponents;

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
