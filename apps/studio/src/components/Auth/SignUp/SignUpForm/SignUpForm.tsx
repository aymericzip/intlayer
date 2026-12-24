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
import type { SignUp } from './useSignUpSchema';

type SignUpFormProps = {
  form: FormInstance<SignUp>;
  onSubmitSuccess: (data: SignUp) => Promise<void> | void;
};

/** Email and password fields of the registration panel. */
export const SignUpForm: FC<SignUpFormProps> = ({ form, onSubmitSuccess }) => {
  const {
    emailInput,
    passwordInput,
    signUpButton,
    termsAndConditionsCheckbox,
  } = useIntlayer('sign-up-form');
  const { minimumLength } = useIntlayer('password-rule');

  return (
    <Form
      isSubmittedOnEnter
      toolName="submitSignUpForm"
      toolDescription="Fill the Intlayer Studio registration form. Never choose a password or accept the terms: the user does both and submits the form themselves."
      onSubmitSuccess={onSubmitSuccess}
      autoComplete
      method="post"
      className="gap-y-3"
      form={form}
    >
      <FormInput
        name="email"
        layoutClassName="px-0"
        toolParamDescription="Email address of the new account."
        type="email"
        label={emailInput.label}
        placeholder={emailInput.placeholder.value}
        isRequired
        autoComplete="email"
      />
      <FormInputPassword
        name="password"
        layoutClassName="px-0"
        toolParamDescription="Leave empty: the user types their password themselves."
        label={passwordInput.label}
        description={minimumLength}
        placeholder={passwordInput.placeholder.value}
        autoComplete="new-password"
        isRequired
      />
      <FormCheckbox
        name="termsAndConditions"
        layoutClassName="px-0"
        toolParamDescription="Leave unchecked: only the user can accept the terms and conditions."
        color="text"
        size="sm"
        inputLabel={termsAndConditionsCheckbox.description}
      />
      <FormButton
        isFullWidth
        type="submit"
        color="text"
        label={signUpButton.ariaLabel.value}
      >
        {signUpButton.text}
      </FormButton>
    </Form>
  );
};
