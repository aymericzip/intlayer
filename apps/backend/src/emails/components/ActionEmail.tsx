import type { Locale } from '@intlayer/types/allLocales';
import {
  type CopyValues,
  renderCopy,
  type TransactionalCopy,
} from './emailCopy';
import {
  EmailButton,
  EmailCopyLink,
  EmailFooter,
  EmailHighlight,
  EmailLayout,
  EmailText,
} from './EmailLayout';

/** Copy of an email whose only purpose is one link. */
export type ActionEmailCopy = {
  heading: string;
  body: string;
  button: string;
  /** Supports the `{username}` placeholder. */
  footer: string;
};

export type ActionEmailProps = {
  locale?: Locale;
  copy: ActionEmailCopy & TransactionalCopy;
  username: string;
  actionUrl: string;
  /** Inbox preview, the one of the copy by default. */
  previewText?: string;
  /** Values of the other placeholders of the heading, body and footer. */
  values?: CopyValues;
};

/** Greeting, one paragraph, one call to action with its raw URL, and footer. */
export const ActionEmail = ({
  locale,
  copy,
  username,
  actionUrl,
  previewText = copy.preview,
  values,
}: ActionEmailProps) => (
  <EmailLayout
    locale={locale}
    previewText={previewText}
    heading={renderCopy(copy.heading, values)}
  >
    <EmailText>{renderCopy(copy.greeting, { username })}</EmailText>
    <EmailText>{renderCopy(copy.body, values)}</EmailText>
    <EmailButton href={actionUrl}>{copy.button}</EmailButton>
    <EmailCopyLink url={actionUrl}>{copy.copyLink}</EmailCopyLink>
    <EmailFooter>
      {renderCopy(copy.footer, {
        ...values,
        username: <EmailHighlight>{username}</EmailHighlight>,
      })}
    </EmailFooter>
  </EmailLayout>
);
