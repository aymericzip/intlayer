import type { UserAPI } from '@intlayer/backend-contract/user';
import { useRegister } from '@intlayer/design-system/api';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import { useSearch } from '@tanstack/react-router';
import { type FC, useRef, useState } from 'react';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { VerifyEmailForm as VerifyEmailFormUI } from '../VerifyEmail';
import type { SignUp } from './SignUpForm';
import { SignUpForm as SignUpFormUI } from './SignUpForm/SignUpForm';

export const SignUpForm: FC = () => {
  const navigate = useLocalizedNavigate();
  const search = useSearch({ strict: false }) as any;
  const userId = search[''] as string | undefined;
  // Account awaiting email verification. Kept in memory only: persisting it
  // made every later visit skip the sign-up form for a stale registration.
  const [user, setUser] = useState<UserAPI | null>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const email = search.email ?? undefined;

  const { mutate: register, isPending } = useRegister();

  const handleRegistration = ({ email, password }: SignUp) => {
    register(
      {
        name: email.split('@')[0],
        email,
        password,
      },
      {
        onSuccess: (response) => {
          if (response?.data?.user) {
            setUser(response.data.user);
          }
        },
      }
    );
  };

  const getEmailContext = () => {
    const email = search.email;
    if (email) {
      return email;
    } else {
      const emailFromInput = emailInputRef.current;
      return emailFromInput?.value;
    }
  };

  const onClickBackToSignIn = () => {
    const email = getEmailContext();

    if (email) {
      navigate({ to: App_Auth_SignIn_Path, search: { email } });
    } else {
      navigate({ to: App_Auth_SignIn_Path });
    }
  };

  const handleEmailValidated = async () => {
    setUser(null);
    onClickBackToSignIn();
  };

  const handleCancel = () => {
    setUser(null);
  };

  return user ? (
    <VerifyEmailFormUI
      onSubmitSuccess={handleEmailValidated}
      onCancel={handleCancel}
      userId={(user?.id ? String(user.id) : undefined) ?? userId}
      email={user.email}
    />
  ) : (
    <SignUpFormUI
      onSubmitSuccess={handleRegistration}
      onClickBackToSignIn={onClickBackToSignIn}
      emailInputRef={emailInputRef}
      defaultEmail={email}
      isLoading={isPending}
    />
  );
};
