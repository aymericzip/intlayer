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

export type MissionRequestedReviewerEmailProps = {
  reviewerUsername: string;
  clientName: string;
  sourceLocale: string;
  targetLocales: string[];
  notes?: string;
  missionLink: string;
};

type MissionRequestedReviewerCopy = {
  /** Supports the `{clientName}` placeholder. */
  preview: string;
  heading: string;
  /** Supports the `{username}` placeholder. */
  greeting: string;
  /** Supports the `{clientName}` placeholder. */
  body: string;
  fromLabel: string;
  toLabel: string;
  messageLabel: string;
  action: string;
  button: string;
  /** Supports the `{clientName}` placeholder. */
  footer: string;
};

const englishCopy: MissionRequestedReviewerCopy = {
  preview: '{clientName} sent you a translation request',
  heading: 'New **translation request**',
  greeting: 'Hello {username},',
  body: '**{clientName}** just sent you a translation request on **Intlayer**. Here are the details:',
  fromLabel: 'From:',
  toLabel: 'To:',
  messageLabel: 'Message:',
  action:
    'Review the request and make your own offer directly in your dashboard. The client is waiting to hear from you!',
  button: 'View request & make an offer',
  footer:
    'You are free to set your own price and terms for this mission. Intlayer simply connects you with clients — the deal is between you and {clientName}.',
};

const localeCopies: PartialLocaleCopies<MissionRequestedReviewerCopy> = {
  en: englishCopy,
  fr: {
    preview: '{clientName} vous a envoyé une demande de traduction',
    heading: 'Nouvelle **demande de traduction**',
    greeting: 'Bonjour {username},',
    body: '**{clientName}** vient de vous envoyer une demande de traduction sur **Intlayer**. Voici les détails :',
    fromLabel: 'De :',
    toLabel: 'Vers :',
    messageLabel: 'Message :',
    action:
      'Examinez la demande et faites votre propre offre directement depuis votre tableau de bord. Le client attend votre réponse !',
    button: 'Voir la demande et faire une offre',
    footer:
      "Vous êtes libre de fixer votre propre prix et vos propres conditions. Intlayer vous met simplement en relation avec des clients — l'accord se fait directement entre vous et {clientName}.",
  },
  es: {
    preview: '{clientName} te envió una solicitud de traducción',
    heading: 'Nueva **solicitud de traducción**',
    greeting: 'Hola {username},',
    body: '**{clientName}** acaba de enviarte una solicitud de traducción en **Intlayer**. Aquí están los detalles:',
    fromLabel: 'De:',
    toLabel: 'A:',
    messageLabel: 'Mensaje:',
    action:
      'Revisa la solicitud y haz tu propia oferta directamente desde tu panel. ¡El cliente está esperando tu respuesta!',
    button: 'Ver solicitud y hacer oferta',
    footer:
      'Eres libre de establecer tu propio precio y condiciones. Intlayer simplemente te conecta con clientes — el acuerdo es entre tú y {clientName}.',
  },
};

/** Subjects are translated in more locales than the content. */
const localeSubjects: Record<EmailLocale, string> = {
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
};

/**
 * Localized subject of the translation request email.
 *
 * @param locale - The recipient locale.
 */
export const getMissionRequestedReviewerSubject = (locale?: Locale): string =>
  resolveLocaleCopy(localeSubjects, locale);

/**
 * Builds the translation request email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createMissionRequestedReviewerEmail = (locale?: Locale) => {
  const MissionRequestedReviewerEmail = ({
    reviewerUsername,
    clientName,
    sourceLocale,
    targetLocales,
    notes,
    missionLink,
  }: MissionRequestedReviewerEmailProps) => {
    const copy = resolveLocaleCopy(localeCopies, locale);

    return (
      <EmailLayout
        // English when the body has no translation
        locale={locale && locale in localeCopies ? locale : 'en'}
        previewText={fillPlaceholders(copy.preview, { clientName })}
        heading={renderCopy(copy.heading)}
      >
        <EmailText>
          {renderCopy(copy.greeting, { username: reviewerUsername })}
        </EmailText>
        <EmailText>{renderCopy(copy.body, { clientName })}</EmailText>
        <EmailText>
          <strong>{copy.fromLabel}</strong> {sourceLocale.toUpperCase()}
          <br />
          <strong>{copy.toLabel}</strong>{' '}
          {targetLocales
            .map((targetLocale) => targetLocale.toUpperCase())
            .join(', ')}
          {notes && (
            <>
              <br />
              <strong>{copy.messageLabel}</strong> {notes}
            </>
          )}
        </EmailText>
        <EmailText>{copy.action}</EmailText>
        <EmailButton href={missionLink}>{copy.button}</EmailButton>
        <EmailFooter>{renderCopy(copy.footer, { clientName })}</EmailFooter>
      </EmailLayout>
    );
  };

  MissionRequestedReviewerEmail.PreviewProps = {
    reviewerUsername: 'ada',
    clientName: 'Alan Turing',
    sourceLocale: 'en',
    targetLocales: ['fr', 'es'],
    notes: 'Please keep the brand names in English.',
    missionLink: 'https://marketplace.intlayer.org/missions/foo',
  } satisfies MissionRequestedReviewerEmailProps;

  return MissionRequestedReviewerEmail;
};

/** Preview of the react-email server. */
export default createMissionRequestedReviewerEmail();
