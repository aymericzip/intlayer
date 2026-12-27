import { useLogin } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { useForm } from '@intlayer/design-system/form';
import {
  App_Auth_AskResetPassword_Path,
  App_Auth_SignUp_Path,
} from '@intlayer/design-system/routes';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { type FC, type ReactNode, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import { IS_SELF_HOSTED } from '#utils/selfHosted.ts';
import { AlternativeLoginMethods } from '../AlternativeLoginMethods';
import { AuthPanel } from '../AuthPanel';
import {
  ExternalsLoginButtons,
  MAIN_PROVIDERS,
} from '../ExternalsLoginButtons';
import { MagicLinkPanel } from '../MagicLink';
import { PasskeyButton } from '../PassKeyButton';
import { Separator } from '../Separator';
import { SSOPanel } from '../SSO';
import { VerifyEmail } from '../VerifyEmail';
import {
  type SignIn,
  SignInForm as SignInFormUI,
  useSignInSchema,
} from './SignInForm/index';

type SignInView = 'credentials' | 'magicLink' | 'sso' | 'verifyEmail';

type SignInFormProps = {
  /** Page to open once signed in, instead of the `redirect_url` parameter. */
  callbackUrl?: string;
  title?: ReactNode;
};

/** Every way to sign in, one panel at a time. */
export const SignInForm: FC<SignInFormProps> = ({ callbackUrl, title }) => {
  const {
    email: defaultEmail,
    targetUrl,
    goToAuthPage,
    completeSignIn,
  } = useAuthNavigation(callbackUrl);
  const { mutateAsync: login } = useLogin();
  const [view, setView] = useState<SignInView>('credentials');
  const page = useIntlayer('sign-in-page');
  const { signUpLink } = useIntlayer('sign-in');
  const { backToLoginButton } = useIntlayer('ask-reset-password');
  const form = useForm(useSignInSchema(), {
    defaultValues: { email: defaultEmail },
  });

  // The two-factor step reads where to go next from the address bar
  useEffect(() => {
    if (!callbackUrl) return;

    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has('redirect_url')) return;

    currentUrl.searchParams.set('redirect_url', callbackUrl);
    window.history.replaceState(window.history.state, '', currentUrl);
  }, [callbackUrl]);

  const handleSubmit = async (credentials: SignIn) => {
    // No `callbackURL` here: better-auth would hard-navigate the browser,
    // racing the session cache and bouncing back to the sign-in page.
    const result = await login(credentials);

    // better-auth resolves on failure, and the mutation cache toasts the error
    if (result.error?.code === 'EMAIL_NOT_VERIFIED') {
      setView('verifyEmail');
      return;
    }

    // Without a user, the account has a second factor: better-auth opens it
    if (result.error || !result.data?.user) return;

    await completeSignIn();
  };

  const email = form.getValues('email');

  const backButton = (
    <Button
      variant="link"
      color="text"
      label={backToLoginButton.text.value}
      onClick={() => setView('credentials')}
    >
      {backToLoginButton.text}
    </Button>
  );

  const renderPanel = () => {
    if (view === 'magicLink') {
      return (
        <MagicLinkPanel
          email={email}
          callbackUrl={targetUrl}
          footer={backButton}
        />
      );
    }

    if (view === 'sso') {
      return (
        <SSOPanel
          domain={email?.split('@')[1]}
          callbackUrl={targetUrl}
          footer={backButton}
        />
      );
    }

    if (view === 'verifyEmail') {
      return (
        <VerifyEmail
          email={email}
          onVerified={(isSignedIn) =>
            isSignedIn ? completeSignIn() : setView('credentials')
          }
          footer={backButton}
        />
      );
    }

    return (
      <AuthPanel
        glyph="key"
        title={title ?? page.title}
        footer={
          <>
            {signUpLink.message}
            <Button
              variant="link"
              label={signUpLink.ariaLabel.value}
              color="text"
              onClick={() =>
                goToAuthPage(App_Auth_SignUp_Path, form.getValues('email'))
              }
            >
              {signUpLink.text}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          {!IS_SELF_HOSTED && (
            <ExternalsLoginButtons
              providers={MAIN_PROVIDERS}
              callbackUrl={targetUrl}
            />
          )}
          <div className="col-span-2">
            <PasskeyButton callbackUrl={targetUrl} />
          </div>
        </div>
        <Separator />
        <SignInFormUI
          form={form}
          onSubmitSuccess={handleSubmit}
          onClickForgotPassword={() =>
            goToAuthPage(
              App_Auth_AskResetPassword_Path,
              form.getValues('email')
            )
          }
        />
        <AlternativeLoginMethods
          callbackUrl={targetUrl}
          onSelectSSO={() => setView('sso')}
          onSelectMagicLink={() => setView('magicLink')}
        />
      </AuthPanel>
    );
  };

  return (
    <SlideTransition
      stepKey={view}
      stepIndex={view === 'credentials' ? 0 : 1}
      className="flex flex-col items-center"
    >
      {renderPanel()}
    </SlideTransition>
  );
};
