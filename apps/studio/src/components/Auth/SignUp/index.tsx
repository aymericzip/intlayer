import { useRegister } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { useForm } from '@intlayer/design-system/form';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import { IS_SELF_HOSTED } from '#utils/selfHosted.ts';
import { AuthPanel } from '../AuthPanel';
import {
  ExternalsLoginButtons,
  MAIN_PROVIDERS,
} from '../ExternalsLoginButtons';
import { Separator } from '../Separator';
import { VerifyEmail } from '../VerifyEmail';
import {
  type SignUp,
  SignUpForm as SignUpFormUI,
  useSignUpSchema,
} from './SignUpForm';

type PendingAccount = { id: string; email: string; password: string };

type SignUpFormProps = {
  /** Page to open once signed in, instead of the `redirect_url` parameter. */
  callbackUrl?: string;
  title?: ReactNode;
  description?: ReactNode;
};

/** Creates an account, then waits for its email address to be verified. */
export const SignUpForm: FC<SignUpFormProps> = ({
  callbackUrl,
  title,
  description,
}) => {
  const {
    email: defaultEmail,
    targetUrl,
    goToAuthPage,
    completeSignIn,
  } = useAuthNavigation(callbackUrl);
  const page = useIntlayer('sign-up-page');
  const { loginLink } = useIntlayer('sign-up-form');
  const { changeEmail } = useIntlayer('verify-email-form');
  const { mutateAsync: register } = useRegister();
  // Kept in memory only: persisting it made every later visit skip the
  // sign-up form for a stale registration.
  const [pendingAccount, setPendingAccount] = useState<PendingAccount | null>(
    null
  );
  const form = useForm(useSignUpSchema(), {
    defaultValues: { email: defaultEmail },
  });

  const handleRegistration = async ({ email, password }: SignUp) => {
    const result = await register({
      name: email.split('@')[0],
      email,
      password,
    });

    if (result.error || !result.data?.user) return;

    // A token means that no verification is needed
    if (result.data.token) {
      await completeSignIn();
      return;
    }

    setPendingAccount({ id: String(result.data.user.id), email, password });
  };

  const renderPanel = () => {
    if (pendingAccount) {
      return (
        <VerifyEmail
          email={pendingAccount.email}
          userId={pendingAccount.id}
          password={pendingAccount.password}
          onVerified={(isSignedIn) =>
            isSignedIn
              ? completeSignIn()
              : goToAuthPage(App_Auth_SignIn_Path, pendingAccount.email)
          }
          footer={
            <Button
              variant="link"
              color="text"
              label={changeEmail.value}
              onClick={() => setPendingAccount(null)}
            >
              {changeEmail}
            </Button>
          }
        />
      );
    }

    return (
      <AuthPanel
        glyph="user"
        title={title ?? page.title}
        description={description}
        footer={
          <>
            {loginLink.message}
            <Button
              variant="link"
              label={loginLink.ariaLabel.value}
              color="text"
              onClick={() =>
                goToAuthPage(App_Auth_SignIn_Path, form.getValues('email'))
              }
            >
              {loginLink.text}
            </Button>
          </>
        }
      >
        {!IS_SELF_HOSTED && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <ExternalsLoginButtons
                providers={MAIN_PROVIDERS}
                callbackUrl={targetUrl}
              />
            </div>
            <Separator />
          </>
        )}
        <SignUpFormUI form={form} onSubmitSuccess={handleRegistration} />
      </AuthPanel>
    );
  };

  return (
    <SlideTransition
      stepKey={pendingAccount ? 'verifyEmail' : 'form'}
      stepIndex={pendingAccount ? 1 : 0}
      className="flex flex-col items-center"
    >
      {renderPanel()}
    </SlideTransition>
  );
};
