import type { Locale } from '@intlayer/types/allLocales';
import type { FC } from 'react';
import { render } from 'react-email';
import {
  createMissionRequestedClientEmail,
  getMissionRequestedClientSubject,
  type MissionRequestedClientEmailProps,
} from './MissionRequestedClientEmail';
import {
  createMissionRequestedReviewerEmail,
  getMissionRequestedReviewerSubject,
  type MissionRequestedReviewerEmailProps,
} from './MissionRequestedReviewerEmail';
import {
  createReviewerApplicationEmail,
  type ReviewerApplicationEmailProps,
} from './ReviewerApplicationEmail';
import {
  createReviewerApprovedEmail,
  getReviewerApprovedSubject,
  type ReviewerApprovedEmailProps,
} from './ReviewerApprovedEmail';
import {
  ReviewerContactEmail,
  type ReviewerContactEmailProps,
} from './ReviewerContactEmail';

const SENDER = 'Intlayer <no-reply@intlayer.org>';

const RESEND_API_URL = 'https://api.resend.com/emails';

/** Props of each e-mail, by type. */
type EmailPropsByType = {
  reviewerApplication: ReviewerApplicationEmailProps;
  reviewerApproved: ReviewerApprovedEmailProps;
  missionRequestedClient: MissionRequestedClientEmailProps;
  missionRequestedReviewer: MissionRequestedReviewerEmailProps;
  reviewerContactInquiry: ReviewerContactEmailProps;
};

export type EmailType = keyof EmailPropsByType;

type EmailDefinition<Props> = (locale?: Locale) => {
  template: FC<Props>;
  subject: string;
};

const EMAILS: {
  [Type in EmailType]: EmailDefinition<EmailPropsByType[Type]>;
} = {
  reviewerApplication: (locale) => ({
    template: createReviewerApplicationEmail(locale),
    subject: 'New reviewer application on Intlayer',
  }),
  reviewerApproved: (locale) => ({
    template: createReviewerApprovedEmail(locale),
    subject: getReviewerApprovedSubject(locale),
  }),
  missionRequestedClient: (locale) => ({
    template: createMissionRequestedClientEmail(locale),
    subject: getMissionRequestedClientSubject(locale),
  }),
  missionRequestedReviewer: (locale) => ({
    template: createMissionRequestedReviewerEmail(locale),
    subject: getMissionRequestedReviewerSubject(locale),
  }),
  reviewerContactInquiry: () => ({
    template: ReviewerContactEmail,
    subject: 'New message from a client — Intlayer',
  }),
};

export type SendEmailOptions<Type extends EmailType> = {
  type: Type;
  to: string;
  /** Locale of the recipient; English when absent or not translated. */
  locale?: string;
  props: EmailPropsByType[Type];
};

/**
 * Renders and sends a marketplace e-mail through Resend. Does nothing when
 * `RESEND_API_KEY` is not set.
 *
 * @throws When Resend refuses the e-mail.
 */
export const sendEmail = async <Type extends EmailType>({
  type,
  to,
  locale,
  props,
}: SendEmailOptions<Type>): Promise<void> => {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) return;

  const { template: Template, subject } = (
    EMAILS[type] as EmailDefinition<EmailPropsByType[Type]>
  )(locale as Locale | undefined);
  const html = await render(<Template {...props} />);

  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ from: SENDER, to, subject, html }),
  });

  if (!response.ok) {
    throw new Error(`Resend refused the ${type} e-mail (${response.status})`);
  }
};

/** Sends an e-mail without waiting, logging a failure instead of throwing. */
export const sendEmailInBackground = <Type extends EmailType>(
  options: SendEmailOptions<Type>
): void => {
  sendEmail(options).catch((error: unknown) => {
    console.error(`[marketplace] ${options.type} e-mail not sent:`, error);
  });
};
