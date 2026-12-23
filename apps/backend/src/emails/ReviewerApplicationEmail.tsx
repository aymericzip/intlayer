import type { Locale } from '@intlayer/types/allLocales';
import {
  type PartialLocaleCopies,
  renderCopy,
  resolveLocaleCopy,
  fillPlaceholders,
} from './components/emailCopy';
import {
  EmailButton,
  EmailCopyLink,
  EmailFooter,
  EmailLayout,
  EmailText,
} from './components/EmailLayout';

export type ReviewerApplicationEmailProps = {
  username: string;
  userEmail: string;
  profileLink: string;
};

type ReviewerApplicationCopy = {
  /** Supports the `{username}` placeholder. */
  preview: string;
  heading: string;
  greeting: string;
  body: string;
  nameLabel: string;
  emailLabel: string;
  action: string;
  button: string;
  copyLink: string;
  footer: string;
};

const englishCopy: ReviewerApplicationCopy = {
  preview: 'New reviewer application from {username}',
  heading: 'New **Reviewer** Application',
  greeting: 'Hello Intlayer Team,',
  body: 'A new user has registered as a reviewer and is awaiting validation:',
  nameLabel: 'Name:',
  emailLabel: 'Email:',
  action:
    'Please review their profile and approve or reject their application.',
  button: 'Review Application',
  copyLink: 'or copy and paste this URL into your browser:',
  footer:
    "This is an automated notification from the Intlayer platform. The user's profile status is currently **pending**.",
};

const localeCopies: PartialLocaleCopies<ReviewerApplicationCopy> = {
  en: englishCopy,
  fr: {
    preview: 'Nouvelle candidature traducteur de {username}',
    heading: 'Nouvelle candidature **traducteur**',
    greeting: 'Bonjour équipe Intlayer,',
    body: "Un nouvel utilisateur s'est inscrit en tant que traducteur et attend une validation :",
    nameLabel: 'Nom :',
    emailLabel: 'Email :',
    action:
      'Veuillez examiner leur profil et approuver ou rejeter leur candidature.',
    button: 'Examiner la candidature',
    copyLink: 'ou copiez et collez cette URL dans votre navigateur :',
    footer:
      "Il s'agit d'une notification automatique de la plateforme Intlayer. Le statut du profil de l'utilisateur est actuellement **en attente**.",
  },
  es: {
    preview: 'Nueva solicitud de traductor de {username}',
    heading: 'Nueva solicitud de **traductor**',
    greeting: 'Hola equipo de Intlayer,',
    body: 'Un nuevo usuario se ha registrado como traductor y está esperando validación:',
    nameLabel: 'Nombre:',
    emailLabel: 'Email:',
    action: 'Por favor, revise su perfil y apruebe o rechace su solicitud.',
    button: 'Revisar solicitud',
    copyLink: 'o copie y pegue esta URL en su navegador:',
    footer:
      'Esta es una notificación automática de la plataforma Intlayer. El estado del perfil del usuario es actualmente **pendiente**.',
  },
};

/**
 * Builds the internal reviewer application email component in one locale.
 *
 * @param locale - The locale of the copy.
 */
export const createReviewerApplicationEmail = (locale?: Locale) => {
  const ReviewerApplicationEmail = ({
    username,
    userEmail,
    profileLink,
  }: ReviewerApplicationEmailProps) => {
    const copy = resolveLocaleCopy(localeCopies, locale);

    return (
      <EmailLayout
        // English when the body has no translation
        locale={locale && locale in localeCopies ? locale : 'en'}
        previewText={fillPlaceholders(copy.preview, { username })}
        heading={renderCopy(copy.heading)}
      >
        <EmailText>{copy.greeting}</EmailText>
        <EmailText>{copy.body}</EmailText>
        <EmailText>
          <strong>{copy.nameLabel}</strong> {username}
          <br />
          <strong>{copy.emailLabel}</strong> {userEmail}
        </EmailText>
        <EmailText>{copy.action}</EmailText>
        <EmailButton href={profileLink}>{copy.button}</EmailButton>
        <EmailCopyLink url={profileLink}>{copy.copyLink}</EmailCopyLink>
        <EmailFooter>{renderCopy(copy.footer)}</EmailFooter>
      </EmailLayout>
    );
  };

  ReviewerApplicationEmail.PreviewProps = {
    username: 'alanturing',
    userEmail: 'alan.turing@example.com',
    profileLink: 'https://studio.intlayer.org/admin/reviewers/foo',
  } satisfies ReviewerApplicationEmailProps;

  return ReviewerApplicationEmail;
};

/** Preview of the react-email server. */
export default createReviewerApplicationEmail();
