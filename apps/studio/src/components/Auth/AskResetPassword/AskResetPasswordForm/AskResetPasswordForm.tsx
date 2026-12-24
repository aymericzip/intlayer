import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type AskResetPassword,
  useAskResetPasswordSchema,
} from './useAskResetPasswordSchema';

type AskResetPasswordFormProps = {
  email?: string;
  onSubmitSuccess: (data: AskResetPassword) => Promise<void> | void;
};

export const AskResetPasswordForm: FC<AskResetPasswordFormProps> = ({
  email,
  onSubmitSuccess,
}) => {
  const { emailInput, sendRecoveryEmailButton } =
    useIntlayer('ask-reset-password');
  const form = useForm(useAskResetPasswordSchema(), {
    defaultValues: { email },
  });

  return (
    <Form
      isSubmittedOnEnter
      toolName="submitPasswordResetRequest"
      toolDescription="Fill the password recovery form with an account email. Once the user submits it, Intlayer emails them a reset link."
      onSubmitSuccess={onSubmitSuccess}
      className="gap-y-3"
      form={form}
    >
      <FormInput
        name="email"
        layoutClassName="px-0"
        toolParamDescription="Email address of the Intlayer account."
        type="email"
        label={emailInput.label}
        placeholder={emailInput.placeholder.value}
        isRequired
        autoComplete="email"
        autoFocus
      />
      <FormButton
        isFullWidth
        type="submit"
        color="text"
        label={sendRecoveryEmailButton.ariaLabel.value}
      >
        {sendRecoveryEmailButton.text}
      </FormButton>
    </Form>
  );
};
