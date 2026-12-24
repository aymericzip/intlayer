import { useSession } from '@intlayer/design-system/api';
import { getAuthAPI } from '@intlayer/design-system/libs';
import { useToast } from '@intlayer/design-system/toaster';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useOAuthCallbackError } from '#hooks/useOAuthCallbackError.ts';
import { hasRequiredScopes } from '#utils/oAuthCallbackError.ts';
import {
  AUTH_PROVIDER_IDS,
  LINK_SCOPES,
  REPOSITORY_PROVIDERS,
  REQUIRED_LINK_SCOPES,
} from '../providers';
import type { RepositoryProvider } from '../types';

/**
 * How the provider was chosen:
 * - `initial`: pre-selected, nothing starts without the user
 * - `click`: picked by the user, a missing account is linked right away
 * - `consent`: back from the provider, whose answer is never asked twice
 */
type SelectionOrigin = 'initial' | 'click' | 'consent';

type ProviderSelection = {
  provider: RepositoryProvider;
  origin: SelectionOrigin;
};

type UseProviderLinkOptions = {
  /** Return to creation after consent, independently of the active project. */
  createProject?: boolean;
  /** Provider selected on mount */
  initialProvider?: RepositoryProvider;
  /** GitLab instance used on mount */
  initialGitlabInstanceUrl?: string;
  /**
   * Called once the provider picked by the user is linked, or could not be
   * linked automatically.
   */
  onProviderResolved?: (isLinked: boolean) => void;
};

export const useProviderLink = ({
  createProject,
  initialProvider,
  initialGitlabInstanceUrl,
  onProviderResolved,
}: UseProviderLinkOptions = {}) => {
  const { session } = useSession();
  const { toast } = useToast();
  const { authentication } = useIntlayer('repository-link');

  useOAuthCallbackError();

  const [selection, setSelection] = useState<ProviderSelection | null>(
    initialProvider ? { provider: initialProvider, origin: 'initial' } : null
  );
  const [isProviderLinked, setIsProviderLinked] = useState<boolean | null>(
    null
  );
  const [isLinking, setIsLinking] = useState(false);
  const [isCheckingProvider, setIsCheckingProvider] = useState(false);
  const [gitlabInstanceUrl, setGitlabInstanceUrl] = useState(
    initialGitlabInstanceUrl ?? 'https://gitlab.com'
  );
  /** Selection already sent to the provider: it is redirected only once. */
  const connectedSelection = useRef<ProviderSelection | null>(null);

  const selectedProvider = selection?.provider ?? null;
  const userId = session?.user?.id;

  const showLinkError = (title: string | undefined, description?: string) =>
    toast({
      title: title ?? authentication?.failed.value,
      description,
      variant: 'error',
    });

  /**
   * Redirects to the consent page of the provider.
   *
   * @returns Whether the redirection started.
   */
  const connectProvider = async (
    provider: RepositoryProvider
  ): Promise<boolean> => {
    // Keeps the current search params (ex: the CLI login context)
    const callbackURL = new URL(window.location.href);
    if (createProject) {
      callbackURL.searchParams.set('createProjectFrom', provider);
    } else {
      callbackURL.searchParams.set(`${provider}_linked`, 'true');
    }

    try {
      setIsLinking(true);

      const { error } = await getAuthAPI().linkSocial({
        provider: AUTH_PROVIDER_IDS[provider],
        scopes: LINK_SCOPES[provider],
        callbackURL: callbackURL.toString(),
        errorCallbackURL: window.location.href,
      });

      if (!error) return true;

      // better-auth resolves with the error instead of throwing. The backend
      // explains the failure (ex: OAuth application not configured on a
      // self-hosted instance)
      showLinkError((error as { title?: string }).title, error.message);
    } catch (error) {
      showLinkError(undefined, (error as Error).message);
    }

    setIsLinking(false);

    return false;
  };

  const resolveSelection = useEffectEvent(
    async (
      currentSelection: ProviderSelection,
      isOutdated: () => boolean
    ): Promise<void> => {
      const { provider, origin } = currentSelection;
      let isLinked = false;
      let hasCheckFailed = false;

      setIsCheckingProvider(true);

      try {
        const response = await getAuthAPI().listAccounts();

        // A sign-in only account lacks the repository scopes: link it again
        isLinked = (response?.data ?? []).some(
          (account: { providerId: string; scopes?: string[] }) =>
            account.providerId === AUTH_PROVIDER_IDS[provider] &&
            hasRequiredScopes(
              REQUIRED_LINK_SCOPES[provider] ?? [],
              account.scopes
            )
        );
        hasCheckFailed = Boolean(response?.error);
      } catch (error) {
        hasCheckFailed = true;
        if (!isOutdated()) {
          showLinkError(undefined, (error as Error).message);
        }
      }

      if (isOutdated()) return;

      setIsCheckingProvider(false);

      if (
        !isLinked &&
        !hasCheckFailed &&
        origin === 'click' &&
        connectedSelection.current !== currentSelection
      ) {
        connectedSelection.current = currentSelection;

        const isRedirecting = await connectProvider(provider);

        if (isRedirecting || isOutdated()) return;
      }

      setIsProviderLinked(isLinked);
      if (origin !== 'initial') onProviderResolved?.(isLinked);
    }
  );

  useEffect(() => {
    if (!selection || !userId) return;

    let isOutdated = false;
    void resolveSelection(selection, () => isOutdated);

    return () => {
      isOutdated = true;
    };
  }, [selection, userId]);

  // Back from the consent page of the provider
  useEffect(() => {
    const url = new URL(window.location.href);
    const linkedProvider = REPOSITORY_PROVIDERS.find((provider) =>
      url.searchParams.has(`${provider}_linked`)
    );
    if (!linkedProvider) return;

    url.searchParams.delete(`${linkedProvider}_linked`);
    window.history.replaceState(window.history.state, '', url);
    // oxlint-disable-next-line react/set-state-in-effect -- OAuth returns to a new page and the provider is read once after hydration.
    setSelection({ provider: linkedProvider, origin: 'consent' });
  }, []);

  const handlePageRestored = useEffectEvent((event: PageTransitionEvent) => {
    if (!event.persisted || !isLinking) return;

    setIsLinking(false);
    setIsProviderLinked(false);
    onProviderResolved?.(false);
  });

  // The back button of the browser can restore the page mid-redirection
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) =>
      handlePageRestored(event);

    window.addEventListener('pageshow', onPageShow);

    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const handleProviderSelect = (
    provider: RepositoryProvider,
    origin: SelectionOrigin = 'click'
  ) => {
    setSelection({ provider, origin });
    setIsProviderLinked(null);
  };

  const handleConnectClick = async () => {
    if (selectedProvider) await connectProvider(selectedProvider);
  };

  return {
    selectedProvider,
    isProviderLinked,
    isLinking,
    isCheckingProvider,
    gitlabInstanceUrl,
    setGitlabInstanceUrl,
    handleProviderSelect,
    handleConnectClick,
  };
};
