import {
  Form,
  FormButton,
  FormInput,
  useForm,
  useFormState,
} from '@intlayer/design-system/form';
import {
  type FC,
  type ReactNode,
  type RefObject,
  useEffect,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type AskResetPassword,
  useAskResetPasswordSchema,
} from './useAskResetPasswordSchema';

type AskResetPasswordFormProps = {
  email?: string;
  onSubmitSuccess: (data: AskResetPassword) => Promise<void> | void;
  onClickBackToLogin: () => void;
  onSubmitError?: (error: Error) => void;
  emailInputRef?: RefObject<HTMLInputElement | null>;
};

export const AskResetPasswordForm: FC<AskResetPasswordFormProps> = ({
  email,
  onSubmitSuccess,
  onSubmitError,
  onClickBackToLogin,
  emailInputRef,
}) => {
  const AskResetPasswordSchema = useAskResetPasswordSchema();
  const {
    emailInput,
    sendRecoveryEmailButton,
    resendRecoveryEmailButton,
    resendInText,
    backToLoginButton,
  } = useIntlayer('ask-reset-password');
  const form = useForm(AskResetPasswordSchema, {
    mode: 'onChange',
    defaultValues: { email },
  });
  const { isSubmitted, isValid } = useFormState(form);

  // Derive isFrozen from form state instead of using setState in effect
  const isFrozen = !isValid || isSubmitted;
  const [submissionState, setSubmissionState] = useState({
    remainingTime: 0,
  });

  useEffect(() => {
    // If form valid and submission is frozen and there is remaining time, start the timer
    if (isValid && isFrozen && submissionState.remainingTime > 0) {
      const interval = setInterval(() => {
        setSubmissionState((prevState) => {
          if (prevState.remainingTime <= 1) {
            clearInterval(interval); // Stop the timer when reaching 0
            return { remainingTime: 0 };
          }
          return { remainingTime: prevState.remainingTime - 1 };
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isValid, isFrozen, submissionState.remainingTime]);

  const getSubmitButtonText = (): ReactNode => {
    if (submissionState.remainingTime > 0) {
      return `${resendInText} ${submissionState.remainingTime}s`;
    }
    return isSubmitted
      ? resendRecoveryEmailButton.text.value
      : sendRecoveryEmailButton.text.value;
  };

  return (
    <Form
      toolName="submitPasswordResetRequest"
      toolDescription="Fill the password recovery form with an account email. Once the user submits it, Intlayer emails them a reset link."
      onSubmitSuccess={onSubmitSuccess}
      onSubmitError={onSubmitError}
      className="gap-y-0"
      form={form}
    >
      <div className="flex flex-col gap-y-6">
        <FormInput
          name="email"
          toolParamDescription="Email address of the Intlayer account."
          label={emailInput.label.value}
          placeholder={emailInput.placeholder.value}
          isRequired
          autoComplete="email"
          minLength={5}
          maxLength={50}
          ref={emailInputRef}
        />
      </div>

      <FormButton
        className="mt-4 w-full"
        type="submit"
        color="text"
        disabled={!isValid || isFrozen}
        variant={isSubmitted ? 'outline' : 'default'}
        label={sendRecoveryEmailButton.ariaLabel.value}
      >
        {getSubmitButtonText()}
      </FormButton>
      {isSubmitted && (
        <FormButton
          className="mt-4 w-full"
          color="text"
          label={backToLoginButton.text.value}
          onClick={onClickBackToLogin}
        >
          {backToLoginButton.text.value}
        </FormButton>
      )}
    </Form>
  );
};
