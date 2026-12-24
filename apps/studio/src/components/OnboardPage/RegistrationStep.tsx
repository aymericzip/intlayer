import { useSession } from '@intlayer/design-system/api';
import { Loader } from '@intlayer/design-system/loader';
import { type FC, useEffect } from 'react';
import { SignUpForm } from '#components/Auth/SignUp';
import { useStep } from './useStep';

/** Creates the account. Skips itself for a signed-in user. */
export const RegistrationStep: FC = () => {
  const { session } = useSession();
  const { nextUrl, goNextStep } = useStep();
  const isSignedIn = Boolean(session?.user);

  useEffect(() => {
    if (isSignedIn) goNextStep({ replace: true });
  }, [isSignedIn]);

  return isSignedIn ? <Loader /> : <SignUpForm callbackUrl={nextUrl} />;
};
