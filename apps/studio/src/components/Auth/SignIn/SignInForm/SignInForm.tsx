import {
  Form,
  FormButton,
  FormCheckbox,
  FormInput,
  FormInputPassword,
  type FormInstance,
} from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { LastUsedIndicator } from '../../LastUsedIndicator';
import type { SignIn } from './useSignInSchema';

type SignInFormProps = {
  form: FormInstance<SignIn>;
  onSubmitSuccess: (data: SignIn) => Promise<void> | void;
  onClickForgotPassword: () => void;
};

/** Email and password fields of the sign-in panel. */
export const SignInForm: FC<SignInFormProps> = ({
  form,
  onSubmitSuccess,
  onClickForgotPassword,
}) => {
  const {
    emailInput,
    passwordInput,
    forgotPasswordLink,
    loginButton,
    rememberMeCheckbox,
  } = useIntlayer('sign-in');

  return (
    <Form
      isSubmittedOnEnter
      toolName="submitSignInForm"
      toolDescription="Fill the Intlayer Studio sign-in form. Never ask for the password: the user types it and submits the form themselves."
      onSubmitSuccess={onSubmitSuccess}
      autoComplete
      method="post"
      className="gap-y-3"
      form={form}
    >
      <FormInput
        name="email"
        layoutClassName="px-0"
        toolParamDescription="Email address of the Intlayer account."
        type="email"
        autoComplete="email"
        label={emailInput.label}
        placeholder={emailInput.placeholder.value}
        isRequired
      />
      <FormInputPassword
        name="password"
        layoutClassName="px-0"
        toolParamDescription="Leave empty: the user types their password themselves."
        autoComplete="current-password"
        label={passwordInput.label}
        placeholder={passwordInput.placeholder.value}
        isRequired
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <FormCheckbox
          name="rememberMe"
          layoutClassName="w-auto px-0"
          toolParamDescription="Whether to keep the user signed in on this device."
          color="text"
          size="sm"
          inputLabel={rememberMeCheckbox.description}
        />
        <FormButton
          variant="link"
          label={forgotPasswordLink.ariaLabel.value}
          color="text"
          size="sm"
          onClick={onClickForgotPassword}
        >
          {forgotPasswordLink.text}
        </FormButton>
      </div>
      <LastUsedIndicator method="email">
        <FormButton
          isFullWidth
          type="submit"
          color="text"
          label={loginButton.ariaLabel.value}
        >
          {loginButton.text}
        </FormButton>
      </LastUsedIndicator>
    </Form>
  );
};
