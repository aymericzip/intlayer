import { useResetPassword, useSession } from '@intlayer/design-system/api';
import { MagneticButton } from '@intlayer/design-system/button';
import {
  App_Auth_AskResetPassword_Path,
  App_Auth_SignIn_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import { AuthPanel } from '../AuthPanel';
import { DefinePasswordForm as DefinePasswordFormUI } from './DefinePasswordForm';
import type { DefinePassword } from './DefinePasswordForm/useDefinePasswordSchema';

type DefinePasswordFormProps = {
  /** Token of the reset link, missing when the backend refused the link. */
  token?: string;
};

type DefinePasswordStatus = 'editing' | 'expired' | 'done';

/** Chooses a new password from a reset link. */
export const DefinePasswordForm: FC<DefinePasswordFormProps> = ({ token }) => {
  const { goToAuthPage } = useAuthNavigation();
  const { session } = useSession();
  const { mutateAsync: resetPassword } = useResetPassword();
  const { title, description } = useIntlayer('reset-password-page');
  const { loginButton } = useIntlayer('sign-in');
  const {
    doneTitle,
    doneDescription,
    expiredTitle,
    expiredDescription,
    requestNewLink,
    goToLoginButton,
  } = useIntlayer('define-password-form');
  const [status, setStatus] = useState<DefinePasswordStatus>(
    token ? 'editing' : 'expired'
  );

  const handleSubmit = async ({ newPassword }: DefinePassword) => {
    const result = await resetPassword({ newPassword, token });

    if (!result.error) {
      setStatus('done');
    } else if (result.error.code === 'INVALID_TOKEN') {
      setStatus('expired');
    }
  };

  const renderPanel = () => {
    if (status === 'expired') {
      return (
        <AuthPanel
          glyph="clock"
          title={expiredTitle}
          description={expiredDescription}
          isTitleFocused
        >
          <MagneticButton
            color="text"
            isFullWidth
            label={requestNewLink.value}
            onClick={() => goToAuthPage(App_Auth_AskResetPassword_Path)}
          >
            {requestNewLink}
          </MagneticButton>
        </AuthPanel>
      );
    }

    if (status === 'done') {
      // Already signed in when the link was asked for from the profile
      const action = session?.user ? goToLoginButton : loginButton;

      return (
        <AuthPanel
          glyph="check"
          title={doneTitle}
          description={doneDescription}
          isTitleFocused
        >
          <MagneticButton
            label={action.ariaLabel.value}
            color="text"
            isFullWidth
            onClick={() =>
              goToAuthPage(session?.user ? App_Home_Path : App_Auth_SignIn_Path)
            }
          >
            {action.text}
          </MagneticButton>
        </AuthPanel>
      );
    }

    return (
      <AuthPanel glyph="lock" title={title} description={description}>
        <DefinePasswordFormUI onSubmitSuccess={handleSubmit} />
      </AuthPanel>
    );
  };

  return (
    <SlideTransition
      stepKey={status}
      stepIndex={status === 'editing' ? 0 : 1}
      className="flex flex-col items-center"
    >
      {renderPanel()}
    </SlideTransition>
  );
};
