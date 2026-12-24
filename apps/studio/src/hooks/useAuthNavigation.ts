import { useSession } from '@intlayer/design-system/api';
import { App_Home_Path } from '@intlayer/design-system/routes';
import { useRouter, useSearch } from '@tanstack/react-router';
import { useLocalizedNavigate } from './useLocalizedNavigate';
import { useNavigateToRedirectUrl } from './useNavigateToRedirectUrl';

type AuthSearch = {
  email?: string;
  redirect_url?: string;
};

const toOptionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value ? value : undefined;

/**
 * Moves between the authentication pages without losing the email already
 * typed nor the page to open once signed in.
 *
 * @param callbackUrl - Page to open once signed in, instead of `redirect_url`
 */
export const useAuthNavigation = (callbackUrl?: string) => {
  const navigate = useLocalizedNavigate();
  const navigateToRedirectUrl = useNavigateToRedirectUrl();
  const router = useRouter();
  const { revalidateSession } = useSession();
  const search = useSearch({ strict: false }) as AuthSearch;

  const redirectUrl = callbackUrl ?? toOptionalString(search.redirect_url);
  const targetUrl = redirectUrl ?? App_Home_Path;

  const goToAuthPage = (path: string, email?: string) =>
    navigate({
      to: path,
      search: { email: email || undefined, redirect_url: redirectUrl },
    });

  /** Opens the target page, with the session that was just created. */
  const completeSignIn = async () => {
    await revalidateSession();
    await router.invalidate();
    await navigateToRedirectUrl(targetUrl, { replace: true });
  };

  return {
    email: toOptionalString(search.email),
    targetUrl,
    goToAuthPage,
    completeSignIn,
  };
};
