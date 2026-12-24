import {
  Form,
  FormButton,
  FormCheckbox,
  FormInput,
  FormInputPassword,
  useForm,
} from '@intlayer/design-system/form';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import type { FC, RefObject } from 'react';
import { useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AlternativeLoginMethods } from '../../AlternativeLoginMethods';
import { LastUsedIndicator } from '../../LastUsedIndicator';
import { type SignIn, useSignInSchema } from './useSignInSchema';

type SignInFormProps = {
  defaultEmail?: string;
  onSubmitSuccess: (data: SignIn) => Promise<void> | void;
  onClickForgotPassword: () => void;
  onClickSignUp: () => void;
  onSubmitError?: (error: Error) => void;
  emailInputRef?: RefObject<HTMLInputElement | null>;
  isLoading?: boolean;
  callbackUrl?: string;
};

const Separator: FC = () => {
  const { or } = useIntlayer('sign-in');

  return (
    <div className="mb-3 flex w-full items-center gap-3 text-center text-base">
      <div className="h-px w-full bg-neutral" />
      <div className="text-neutral">{or}</div>
      <div className="h-px w-full bg-neutral" />
    </div>
  );
};

export const SignInForm: FC<SignInFormProps> = ({
  defaultEmail,
  onSubmitSuccess,
  onSubmitError,
  onClickForgotPassword,
  onClickSignUp,
  emailInputRef,
  isLoading,
  callbackUrl,
}) => {
  const SignInSchema = useSignInSchema();

  const form = useForm(SignInSchema, {
    defaultValues: {
      email: defaultEmail,
    },
  });
  const [email, setEmail] = usePersistedStore<string | undefined>(
    'email',
    defaultEmail
  );
  const [showAll, setShowAll] = useState(false);
  const {
    emailInput,
    passwordInput,
    forgotPasswordLink,
    loginButton,
    signUpLink,
    rememberMeCheckbox,
  } = useIntlayer('sign-in');

  // Watch email field changes
  useEffect(() => form.watch((values) => setEmail(values.email)), [form]);

  return (
    <>
      <Form
        toolName="submitSignInForm"
        toolDescription="Fill the Intlayer Studio sign-in form. Never ask for the password: the user types it and submits the form themselves."
        onSubmitSuccess={onSubmitSuccess}
        onSubmitError={onSubmitError}
        autoComplete
        method="post"
        className="gap-y-0"
        form={form}
      >
        <div className="flex flex-col gap-y-6">
          <FormInput
            name="email"
            toolParamDescription="Email address of the Intlayer account."
            type="email"
            autoComplete="email"
            label={emailInput.label.value}
            placeholder={emailInput.placeholder.value}
            isRequired
            ref={emailInputRef}
          />

          <FormInputPassword
            name="password"
            toolParamDescription="Leave empty: the user types their password themselves."
            autoComplete="current-password"
            label={passwordInput.label.value}
            placeholder={passwordInput.placeholder.value}
            isRequired
          />
        </div>

        <FormButton
          className="ms-auto mt-2 block"
          variant="link"
          label={forgotPasswordLink.ariaLabel.value}
          color="text"
          size="sm"
          onClick={onClickForgotPassword}
        >
          {forgotPasswordLink.text}
        </FormButton>

        <FormCheckbox
          name="rememberMe"
          toolParamDescription="Whether to keep the user signed in on this device."
          size="md"
          color="text"
          inputLabel={rememberMeCheckbox.description}
        />

        <div className="mt-4">
          <LastUsedIndicator method="email">
            <FormButton
              className="w-full"
              type="submit"
              color="text"
              isLoading={isLoading}
              label={loginButton.ariaLabel.value}
            >
              {loginButton.text}
            </FormButton>
          </LastUsedIndicator>
        </div>

        <span className="m-auto mt-3 flex w-full items-center justify-center text-xs text-neutral">
          {signUpLink.message}
          <FormButton
            variant="link"
            label={signUpLink.ariaLabel.value}
            color="text"
            size="sm"
            onClick={onClickSignUp}
          >
            {signUpLink.text}
          </FormButton>
        </span>
      </Form>
      <Separator />
      <AlternativeLoginMethods
        showAll={showAll}
        setShowAll={setShowAll}
        email={email}
        callbackUrl={callbackUrl}
      />
    </>
  );
};
