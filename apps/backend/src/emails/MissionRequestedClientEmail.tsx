import type { Locale } from '@intlayer/types/allLocales';
import {
  type EmailLocale,
  type PartialLocaleCopies,
  renderCopy,
  resolveLocaleCopy,
  fillPlaceholders,
} from './components/emailCopy';
import {
  EmailButton,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type MissionRequestedClientEmailProps = {
  clientUsername: string;
  reviewerName: string;
  missionLink: string;
};

type MissionRequestedClientCopy = {
  /** Supports the `{reviewerName}` placeholder. */
  preview: string;
  heading: string;
  /** Supports the `{username}` placeholder. */
  greeting: string;
  /** Supports the `{reviewerName}` placeholder. */
  body: string;
  tracking: string;
  button: string;
  footer: string;
};

const englishCopy: MissionRequestedClientCopy = {
  preview: 'Your request to {reviewerName} has been sent',
  heading: 'Your request has been **sent**',
  greeting: 'Hello {username},',
  body: 'Your contact request to **{reviewerName}** has been successfully sent. They will review your project details and get back to you with a custom offer.',
  tracking:
    'You can track the status of your request and communicate directly with the reviewer from your dashboard.',
  button: 'View your request',
  footer:
    'Intlayer connects you with professional reviewers. The final price will be agreed directly between you and the reviewer.',
};

const localeCopies: PartialLocaleCopies<MissionRequestedClientCopy> = {
  en: englishCopy,
  fr: {
    preview: 'Votre demande à {reviewerName} a été envoyée',
    heading: 'Votre demande a été **envoyée**',
    greeting: 'Bonjour {username},',
    body: 'Votre demande de contact à **{reviewerName}** a bien été envoyée. Il/elle va examiner les détails de votre projet et vous recontacter avec une offre personnalisée.',
    tracking:
      "Vous pouvez suivre l'état de votre demande et communiquer directement avec le traducteur depuis votre tableau de bord.",
    button: 'Voir ma demande',
    footer:
      'Intlayer vous met en relation avec des traducteurs professionnels. Le prix final sera convenu directement entre vous et le traducteur.',
  },
  es: {
    preview: 'Tu solicitud a {reviewerName} ha sido enviada',
    heading: 'Tu solicitud ha sido **enviada**',
    greeting: 'Hola {username},',
    body: 'Tu solicitud de contacto a **{reviewerName}** ha sido enviada con éxito. Revisará los detalles de tu proyecto y te responderá con una oferta personalizada.',
    tracking:
      'Puedes seguir el estado de tu solicitud y comunicarte directamente con el revisor desde tu panel.',
    button: 'Ver mi solicitud',
    footer:
      'Intlayer te conecta con revisores profesionales. El precio final se acordará directamente entre tú y el revisor.',
  },
};

/** Subjects are translated in more locales than the content. */
const localeSubjects: Record<EmailLocale, string> = {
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
};

/**
 * Localized subject of the translation request confirmation email.
 *
 * @param locale - The recipient locale.
 */
export const getMissionRequestedClientSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeSubjects, locale);

/**
 * Builds the translation request confirmation email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createMissionRequestedClientEmail = (locale?: Locale) => {
  const MissionRequestedClientEmail = ({
    clientUsername,
    reviewerName,
    missionLink,
  }: MissionRequestedClientEmailProps) => {
    const copy = resolveLocaleCopy(localeCopies, locale);

    return (
      <EmailLayout
        // English when the body has no translation
        locale={locale && locale in localeCopies ? locale : 'en'}
        previewText={fillPlaceholders(copy.preview, { reviewerName })}
        heading={renderCopy(copy.heading)}
      >
        <EmailText>
          {renderCopy(copy.greeting, { username: clientUsername })}
        </EmailText>
        <EmailText>{renderCopy(copy.body, { reviewerName })}</EmailText>
        <EmailText>{copy.tracking}</EmailText>
        <EmailButton href={missionLink}>{copy.button}</EmailButton>
        <EmailFooter>{copy.footer}</EmailFooter>
      </EmailLayout>
    );
  };

  MissionRequestedClientEmail.PreviewProps = {
    clientUsername: 'alanturing',
    reviewerName: 'Ada Lovelace',
    missionLink: 'https://marketplace.intlayer.org/missions/foo',
  } satisfies MissionRequestedClientEmailProps;

  return MissionRequestedClientEmail;
};

/** Preview of the react-email server. */
export default createMissionRequestedClientEmail();
