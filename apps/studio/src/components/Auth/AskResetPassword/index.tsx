import { useAskResetPassword } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  App_Auth_ResetPassword_Path,
  App_Auth_SignIn_Path,
} from '@intlayer/design-system/routes';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';
import { AuthPanel } from '../AuthPanel';
import { CheckInbox } from '../CheckInbox';
import {
  type AskResetPassword,
  AskResetPasswordForm as AskResetPasswordFormUI,
} from './AskResetPasswordForm';

/** Sends a reset link, then tells where to find it. */
export const AskResetPasswordForm: FC = () => {
  const { email: defaultEmail, goToAuthPage } = useAuthNavigation();
  const { mutateAsync: askResetPassword, isPending } = useAskResetPassword();
  const { title, description } = useIntlayer('ask-reset-password-page');
  const { backToLoginButton } = useIntlayer('ask-reset-password');
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);

  const sendLink = async ({ email }: AskResetPassword) => {
    const result = await askResetPassword({
      email,
      redirectTo: getAuthCallbackUrl(App_Auth_ResetPassword_Path),
    });

    if (!result.error) setSentToEmail(email);
  };

  const backButton = (
    <Button
      variant="link"
      color="text"
      label={backToLoginButton.text.value}
      onClick={() =>
        goToAuthPage(App_Auth_SignIn_Path, sentToEmail ?? defaultEmail)
      }
    >
      {backToLoginButton.text}
    </Button>
  );

  const renderPanel = () => {
    if (sentToEmail) {
      return (
        <CheckInbox
          email={sentToEmail}
          purpose="resetPassword"
          onResend={() => sendLink({ email: sentToEmail })}
          isResending={isPending}
          footer={backButton}
        />
      );
    }

    return (
      <AuthPanel
        glyph="lock"
        title={title}
        description={description}
        footer={backButton}
      >
        <AskResetPasswordFormUI
          email={defaultEmail}
          onSubmitSuccess={sendLink}
        />
      </AuthPanel>
    );
  };

  return (
    <SlideTransition
      stepKey={sentToEmail ? 'sent' : 'form'}
      stepIndex={sentToEmail ? 1 : 0}
      className="flex flex-col items-center"
    >
      {renderPanel()}
    </SlideTransition>
  );
};
