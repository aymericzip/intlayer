import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AuthPanel } from '../AuthPanel';
import { ResendButton } from './ResendButton';

type CheckInboxProps = {
  email: string;
  /** What the email is for. */
  purpose: 'resetPassword' | 'signIn';
  onResend: () => void;
  isResending?: boolean;
  footer?: ReactNode;
};

/** Shown once an email with a link was sent. */
export const CheckInbox: FC<CheckInboxProps> = ({
  email,
  purpose,
  onResend,
  isResending,
  footer,
}) => {
  const { title, resetSentTo, signInSentTo, spamHint } =
    useIntlayer('check-inbox');
  const sentTo = purpose === 'signIn' ? signInSentTo : resetSentTo;

  return (
    <AuthPanel
      glyph="envelope"
      title={title}
      description={sentTo({ email: <EmailAddress>{email}</EmailAddress> })}
      footer={footer}
      isTitleFocused
    >
      <p className="text-center text-sm text-neutral">{spamHint}</p>
      <ResendButton onResend={onResend} isLoading={isResending} />
    </AuthPanel>
  );
};

/** Email address inside a sentence, readable in right-to-left languages. */
export const EmailAddress: FC<{ children: string }> = ({ children }) => (
  <strong className="font-medium wrap-anywhere text-text" dir="ltr">
    {children}
  </strong>
);
