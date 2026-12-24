// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { useProviderLink } from './useProviderLink';

type LinkResult = { error: { message: string } | null };

let accounts: { providerId: string; scopes?: string[] }[] = [];
const linkSocial = vi.fn(async (): Promise<LinkResult> => ({ error: null }));
const toast = vi.fn();
const onProviderResolved = vi.fn();

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { user: { id: 'user' } } }),
}));
vi.mock('@intlayer/design-system/libs', () => ({
  getAuthAPI: () => ({
    listAccounts: async () => ({ data: accounts }),
    linkSocial,
  }),
}));
vi.mock('@intlayer/design-system/toaster', () => ({
  useToast: () => ({ toast }),
}));
vi.mock('react-intlayer', () => ({ useIntlayer: () => ({}) }));
vi.mock('#hooks/useOAuthCallbackError.ts', () => ({
  useOAuthCallbackError: () => undefined,
}));
vi.mock('../providers', () => ({
  AUTH_PROVIDER_IDS: { github: 'github' },
  LINK_SCOPES: { github: ['repo'] },
  REPOSITORY_PROVIDERS: ['github'],
  REQUIRED_LINK_SCOPES: { github: ['repo'] },
}));

const ProviderLink = ({ isPreselected }: { isPreselected?: boolean }) => {
  const { handleProviderSelect, isProviderLinked } = useProviderLink({
    initialProvider: isPreselected ? 'github' : undefined,
    onProviderResolved,
  });

  return (
    <button type="button" onClick={() => handleProviderSelect('github')}>
      {String(isProviderLinked)}
    </button>
  );
};

const renderProviderLink = (isPreselected?: boolean) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() => root.render(<ProviderLink isPreselected={isPreselected} />));
};

beforeEach(() => {
  accounts = [];
  vi.clearAllMocks();
});

it('opens the consent page when the picked provider is not linked', async () => {
  renderProviderLink();
  fireEvent.click(screen.getByRole('button'));

  await waitFor(() => expect(linkSocial).toHaveBeenCalledOnce());
  expect(onProviderResolved).not.toHaveBeenCalled();
});

it('continues without consent when the account is already linked', async () => {
  accounts = [{ providerId: 'github', scopes: ['repo'] }];
  renderProviderLink();
  fireEvent.click(screen.getByRole('button'));

  await waitFor(() =>
    expect(onProviderResolved).toHaveBeenCalledExactlyOnceWith(true)
  );
  expect(linkSocial).not.toHaveBeenCalled();
});

it('falls back to the connect button when the redirection fails', async () => {
  linkSocial.mockResolvedValueOnce({ error: { message: 'Not configured' } });
  renderProviderLink();
  fireEvent.click(screen.getByRole('button'));

  await waitFor(() =>
    expect(onProviderResolved).toHaveBeenCalledExactlyOnceWith(false)
  );
  expect(toast).toHaveBeenCalledOnce();
});

it('never asks for consent again when coming back from the provider', async () => {
  const originalUrl = window.location.href;
  onTestFinished(() => window.history.replaceState(null, '', originalUrl));
  window.history.replaceState(null, '', '/projects?github_linked=true');
  renderProviderLink();

  await waitFor(() =>
    expect(onProviderResolved).toHaveBeenCalledExactlyOnceWith(false)
  );
  expect(linkSocial).not.toHaveBeenCalled();
  expect(window.location.search).toBe('');
});

it('only checks a pre-selected provider', async () => {
  renderProviderLink(true);

  await screen.findByText('false');
  expect(linkSocial).not.toHaveBeenCalled();
  expect(onProviderResolved).not.toHaveBeenCalled();
});
