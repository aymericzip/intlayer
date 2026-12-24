import { useUser } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  Form,
  FormButton,
  FormCheckbox,
  FormInputPassword,
  useForm,
} from '@intlayer/design-system/form';
import { ModalActions } from '@intlayer/design-system/modal';
import { App_Auth_AskResetPassword_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import {
  type ChangePassword,
  useChangePasswordSchema,
} from './useChangePasswordSchema';

type ChangePasswordFormProps = {
  onSubmitSuccess: (data: ChangePassword) => Promise<void> | void;
};

export const ChangePasswordForm: FC<ChangePasswordFormProps> = ({
  onSubmitSuccess,
}) => {
  const {
    currentPasswordInput,
    newPasswordInput,
    signOutOtherDevices,
    changePasswordButton,
  } = useIntlayer('change-password-schema');
  const { minimumLength } = useIntlayer('password-rule');
  const { forgotPasswordLink } = useIntlayer('sign-in');
  const { user } = useUser();
  const { goToAuthPage } = useAuthNavigation();
  const form = useForm(useChangePasswordSchema());

  return (
    <Form
      isSubmittedOnEnter
      onSubmitSuccess={onSubmitSuccess}
      autoComplete
      method="post"
      className="gap-y-3"
      form={form}
    >
      {/* Tells password managers which account the new password is for */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={user?.email ?? ''}
        readOnly
        hidden
      />
      <FormInputPassword
        name="currentPassword"
        layoutClassName="px-0"
        label={currentPasswordInput.label}
        placeholder={currentPasswordInput.placeholder.value}
        autoComplete="current-password"
        minLength={1}
        isRequired
      />
      <Button
        variant="link"
        color="text"
        size="sm"
        className="ms-auto"
        label={forgotPasswordLink.ariaLabel.value}
        onClick={() =>
          goToAuthPage(App_Auth_AskResetPassword_Path, user?.email)
        }
      >
        {forgotPasswordLink.text}
      </Button>
      <FormInputPassword
        name="newPassword"
        layoutClassName="px-0"
        label={newPasswordInput.label}
        description={minimumLength}
        placeholder={newPasswordInput.placeholder.value}
        autoComplete="new-password"
        isRequired
      />
      <FormCheckbox
        name="revokeOtherSessions"
        layoutClassName="px-0"
        color="text"
        size="sm"
        inputLabel={signOutOtherDevices}
      />
      <ModalActions>
        <FormButton
          type="submit"
          color="text"
          label={changePasswordButton.ariaLabel.value}
        >
          {changePasswordButton.text}
        </FormButton>
      </ModalActions>
    </Form>
  );
};
