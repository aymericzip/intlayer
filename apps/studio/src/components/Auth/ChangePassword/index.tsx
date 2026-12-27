import { useChangePassword, useUser } from '@intlayer/design-system/api';
import { MagneticButton } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import { Modal } from '@intlayer/design-system/modal';
import { App_Home_Path } from '@intlayer/design-system/routes';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { AuthPanel } from '../AuthPanel';
import { SetPasswordByEmail } from '../SetPasswordByEmail';
import { ChangePasswordForm as ChangePasswordFormUI } from './ChangePasswordForm';
import type { ChangePassword } from './ChangePasswordForm/useChangePasswordSchema';
import { useHasPassword } from './useHasPassword';

/** Changes the password of the signed-in user, on its own page. */
export const ChangePasswordForm: FC = () => {
  const navigate = useLocalizedNavigate();
  const { user } = useUser();
  const hasPassword = useHasPassword();
  const { mutateAsync: changePassword } = useChangePassword();
  const [isDone, setIsDone] = useState(false);
  const { title } = useIntlayer('change-password-page');
  const { title: setPasswordTitle } = useIntlayer('set-password-by-email');
  const { goToLoginButton } = useIntlayer('change-password-form');
  const { doneTitle, doneDescription } = useIntlayer('define-password-form');

  if (!user) return null;

  if (hasPassword === undefined) return <Loader />;

  if (!hasPassword) {
    return (
      <AuthPanel glyph="lock" title={setPasswordTitle}>
        <SetPasswordByEmail />
      </AuthPanel>
    );
  }

  const handleSubmit = async (data: ChangePassword) => {
    // better-auth resolves on failure, with `error` set
    const result = await changePassword(data);

    if (!result.error) setIsDone(true);
  };

  const renderPanel = () => {
    if (isDone) {
      return (
        <AuthPanel
          glyph="check"
          title={doneTitle}
          description={doneDescription}
          isTitleFocused
        >
          <MagneticButton
            label={goToLoginButton.ariaLabel.value}
            color="text"
            isFullWidth
            onClick={() => navigate({ to: App_Home_Path })}
          >
            {goToLoginButton.text}
          </MagneticButton>
        </AuthPanel>
      );
    }

    return (
      <AuthPanel glyph="lock" title={title}>
        <ChangePasswordFormUI onSubmitSuccess={handleSubmit} />
      </AuthPanel>
    );
  };

  return (
    <SlideTransition
      stepKey={isDone ? 'done' : 'form'}
      stepIndex={isDone ? 1 : 0}
      className="flex flex-col items-center"
    >
      {renderPanel()}
    </SlideTransition>
  );
};

type ChangePasswordModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

/** Changes the password, or sets a first one, without leaving the page. */
export const ChangePasswordModal: FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const hasPassword = useHasPassword();
  const { mutateAsync: changePassword } = useChangePassword();
  const { openButton } = useIntlayer('change-password-form');
  const { title: setPasswordTitle } = useIntlayer('set-password-by-email');

  const handleSubmit = async (data: ChangePassword) => {
    const result = await changePassword(data);

    if (!result.error) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={hasPassword === false ? setPasswordTitle : openButton.text}
      padding="md"
    >
      {isOpen &&
        (hasPassword === undefined ? (
          <Loader />
        ) : hasPassword ? (
          <ChangePasswordFormUI onSubmitSuccess={handleSubmit} />
        ) : (
          <SetPasswordByEmail />
        ))}
    </Modal>
  );
};
