'use client';

import type { SessionAPI } from '@intlayer/backend-contract/session';
import {
  type UseMutationResult,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { AuthAPI } from '../../libs/auth';
import { playSound } from '../../utils/playSound';
import { useIntlayerAuth } from '../useIntlayerAPI';

/**
 * Mutation result of an auth API method, named through `AuthAPI`: the
 * inferred type reaches private better-auth chunks (non-portable).
 */
type AuthMutationResult<Method extends keyof AuthAPI> = UseMutationResult<
  Awaited<ReturnType<AuthAPI[Method]>>,
  Error,
  Parameters<AuthAPI[Method]>[0]
>;

export const useLogin = () => {
  const intlayerAuth = useIntlayerAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['login'],
    // The sign-in page opens its verification view instead
    meta: { signal: 'login', handledErrorCodes: ['EMAIL_NOT_VERIFIED'] },
    mutationFn: (args: Parameters<AuthAPI['signInEmail']>[0]) =>
      intlayerAuth.signInEmail(args),
    onSuccess: (data) => {
      // better-auth resolves (never throws) on a failed sign-in, with
      // `data: null` and `error` set; the global mutation cache toasts it.
      if (!data.data?.user) return;

      playSound('signIn');

      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...session,
        user: data.data.user,
      });
      queryClient.invalidateQueries({ queryKey: ['session'] });
      queryClient.invalidateQueries({ queryKey: ['deviceSessions'] });
    },
  });
};

export const useSignInSocial = (): AuthMutationResult<'signInSocial'> => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['signInSocial'],
    meta: { signal: 'login_social_started' },
    mutationFn: (args: Parameters<AuthAPI['signInSocial']>[0]) =>
      intlayerAuth.signInSocial(args),
  });
};

export const useListAccounts = () => {
  const intlayerAuth = useIntlayerAuth();
  return useQuery({
    queryKey: ['listAccounts'],
    queryFn: () => intlayerAuth.listAccounts({ query: {} }),
  });
};

export const useUnlinkAccount = () => {
  const intlayerAuth = useIntlayerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['unlinkAccount'],
    mutationFn: (args: Parameters<AuthAPI['unlinkAccount']>[0]) =>
      intlayerAuth.unlinkAccount(args),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listAccounts'] });
    },
  });
};

export const useLinkSocial = () => {
  const intlayerAuth = useIntlayerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['linkSocial'],
    meta: { signal: 'social_account_linked' },
    mutationFn: (args: Parameters<AuthAPI['linkSocial']>[0]) =>
      intlayerAuth.linkSocial(args),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listAccounts'] });
    },
  });
};

export const useGetVerifyEmailStatus = () => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['getVerifyEmailStatus'],
    mutationFn: (args: Parameters<AuthAPI['verifyEmailSession']>[0]) =>
      intlayerAuth.verifyEmailSession(args),
  });
};

export const useRegister = (): AuthMutationResult<'signUpEmail'> => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['register'],
    meta: { signal: 'signup' },
    mutationFn: (args: Parameters<AuthAPI['signUpEmail']>[0]) =>
      intlayerAuth.signUpEmail(args),
  });
};

const LOGOUT_QUERY_KEYS: string[][] = [
  ['session'],
  ['users'],
  ['organizations'],
  ['projects'],
  ['dictionaries'],
  ['tags'],
];

export const useLogout = () => {
  const intlayerAuth = useIntlayerAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['logout'],
    meta: { signal: 'logout' },
    mutationFn: () => intlayerAuth.signOut({}),
    onMutate: () => playSound('signOut'),
    // removeQueries instead of resetQueries: evicts cached data without
    // triggering a re-fetch. A re-fetch (resetQueries) can race with the
    // signOut response and resurrect a session from better-auth's
    // short-lived cookie cache, causing an infinite redirect loop between
    // the dashboard and the login page.
    onSettled: () => {
      LOGOUT_QUERY_KEYS.forEach((queryKey) => {
        queryClient.removeQueries({ queryKey });
      });
    },
  });
};

export const useChangePassword = () => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['changePassword'],
    mutationFn: (args: Parameters<AuthAPI['changePasswordSession']>[0]) =>
      intlayerAuth.changePasswordSession(args),
  });
};

export const useAskResetPassword = () => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['askResetPassword'],
    meta: { signal: 'password_reset_requested' },
    mutationFn: (args: Parameters<AuthAPI['requestPasswordResetSession']>[0]) =>
      intlayerAuth.requestPasswordResetSession(args),
  });
};

export const useResetPassword = () => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['resetPassword'],
    mutationFn: (args: Parameters<AuthAPI['resetPassword']>[0]) =>
      intlayerAuth.resetPassword(args),
  });
};

export const useVerifyEmail = () => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['verifyEmail'],
    mutationFn: (args: Parameters<AuthAPI['verifyEmailSession']>[0]) =>
      intlayerAuth.verifyEmailSession(args),
  });
};

export const useSendVerificationEmail =
  (): AuthMutationResult<'sendVerificationEmail'> => {
    const intlayerAuth = useIntlayerAuth();

    return useMutation({
      mutationKey: ['sendVerificationEmail'],
      mutationFn: (args: Parameters<AuthAPI['sendVerificationEmail']>[0]) =>
        intlayerAuth.sendVerificationEmail(args),
    });
  };

export const useGetUserByAccount = () => {
  const intlayerAuth = useIntlayerAuth();

  return useMutation({
    mutationKey: ['user'],
    mutationFn: (args: Parameters<AuthAPI['accountInfo']>[0]) =>
      intlayerAuth.accountInfo(args),
  });
};

export const useEnableTwoFactor = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['enableTwoFactor'],
    meta: { signal: 'two_factor_enabled' },
    mutationFn: (args: Parameters<AuthAPI['enableTwoFactor']>[0]) =>
      intlayerAuth.enableTwoFactor(args),
  });
};

export const useDisableTwoFactor = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['disableTwoFactor'],
    meta: { signal: 'two_factor_disabled' },
    mutationFn: (args: Parameters<AuthAPI['disableTwoFactor']>[0]) =>
      intlayerAuth.disableTwoFactor(args),
  });
};

export const useVerifyTotp = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['verifyTotp'],
    mutationFn: (args: Parameters<AuthAPI['verifyTotp']>[0]) =>
      intlayerAuth.verifyTotp(args),
  });
};

export const useVerifyBackupCode = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['verifyBackupCode'],
    mutationFn: (args: Parameters<AuthAPI['verifyBackupCode']>[0]) =>
      intlayerAuth.verifyBackupCode(args),
  });
};

export const useAddPasskey = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['addPasskey'],
    meta: { signal: 'passkey_added' },
    mutationFn: (args: Parameters<AuthAPI['addPasskey']>[0]) =>
      intlayerAuth.addPasskey(args),
  });
};

export const useSignInPasskey = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['signInPasskey'],
    meta: { signal: 'login_passkey' },
    mutationFn: (args?: Parameters<AuthAPI['signInPasskey']>[0]) =>
      intlayerAuth.signInPasskey(args),
    onSuccess: (result) => {
      // better-auth resolves on failure, as for a cancelled prompt
      if (!result?.error) playSound('signIn');
    },
  });
};

export const useDeletePasskey = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['deletePasskey'],
    mutationFn: (args: Parameters<AuthAPI['deletePasskey']>[0]) =>
      intlayerAuth.deletePasskey(args),
  });
};

export const useListPasskeys = () => {
  const intlayerAuth = useIntlayerAuth();
  return useQuery({
    queryKey: ['listPasskeys'],
    queryFn: () => intlayerAuth.listPasskeys(),
  });
};

export const useSignInMagicLink = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['signInMagicLink'],
    meta: { signal: 'login_magic_link_requested' },
    mutationFn: (args?: any) => intlayerAuth.signInMagicLink(args),
  });
};

export const useRegisterSSO = (): AuthMutationResult<'registerSSO'> => {
  const intlayerAuth = useIntlayerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['registerSSO'],
    meta: { signal: 'sso_provider_added' },
    mutationFn: (args: Parameters<AuthAPI['registerSSO']>[0]) =>
      intlayerAuth.registerSSO(args),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ssoProviders'] });
    },
  });
};

export const useSignInSSO = () => {
  const intlayerAuth = useIntlayerAuth();
  return useMutation({
    mutationKey: ['signInSSO'],
    meta: { signal: 'login_sso_started' },
    mutationFn: (args: Parameters<AuthAPI['signInSSO']>[0]) =>
      intlayerAuth.signInSSO(args),
  });
};

export const useListSSOProviders = () => {
  const intlayerAuth = useIntlayerAuth();
  return useQuery({
    queryKey: ['ssoProviders'],
    queryFn: () => intlayerAuth.listSSOProviders(),
  });
};

export const useDeleteSSOProvider = () => {
  const intlayerAuth = useIntlayerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['deleteSSOProvider'],
    mutationFn: (args: Parameters<AuthAPI['deleteSSOProvider']>[0]) =>
      intlayerAuth.deleteSSOProvider(args),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ssoProviders'] });
    },
  });
};
