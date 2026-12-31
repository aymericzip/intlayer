import { afterEach, expect, it, mock, vi } from 'bun:test';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, waitFor } from '@testing-library/react';

const identify = vi.fn();
const getAnalyticsToken = vi.fn(async () => 'token');
let session: SessionAPI | null | undefined;

const builtConfiguration = await import('@intlayer/config/built');
mock.module('@intlayer/config/built', () => ({
  ...builtConfiguration,
  auth: { clientId: 'client-id' },
  analytics: { enabled: true },
}));
mock.module('react-intlayer/analytics', () => ({
  useTracker: () => ({ identify, track: vi.fn() }),
}));
mock.module('../api/useAuth/useSession', () => ({
  useSession: () => ({ session }),
}));
mock.module('../libs/auth', () => ({
  getAuthAPI: () => ({ getAnalyticsToken }),
}));

const { AnalyticsIdentity, getAnalyticsAttributes } =
  await import('./AnalyticsIdentity');

const signedIn = {
  user: {
    id: 'user-id',
    email: 'user@example.com',
    name: 'User',
    lastLoginMethod: 'github',
  },
  organization: { plan: { type: 'PREMIUM' } },
  roles: ['org_admin'],
} as unknown as SessionAPI;

const renderIdentity = () => {
  const queryClient = new QueryClient();
  const createTree = () => (
    <QueryClientProvider client={queryClient}>
      <AnalyticsIdentity />
    </QueryClientProvider>
  );
  const { rerender } = render(createTree());

  return () => rerender(createTree());
};

afterEach(() => {
  cleanup();
  identify.mockClear();
  getAnalyticsToken.mockClear();
});

it('identifies the user, then forgets them on sign-out', async () => {
  session = signedIn;
  const update = renderIdentity();

  await waitFor(() =>
    expect(identify).toHaveBeenLastCalledWith({
      token: 'token',
      session: { plan: 'premium', role: 'admin', login_method: 'github' },
    })
  );

  session = null;
  update();
  expect(identify).toHaveBeenLastCalledWith(null);
});

it('waits for the session', () => {
  session = undefined;
  renderIdentity();

  expect(identify).not.toHaveBeenCalled();
  expect(getAnalyticsToken).not.toHaveBeenCalled();
});

it('never identifies the shared account of the demo', () => {
  session = { ...signedIn, isDemo: true };
  renderIdentity();

  expect(identify).toHaveBeenCalledWith(null);
  expect(getAnalyticsToken).not.toHaveBeenCalled();
});

it('gives no plan nor role without an organization', () => {
  expect(
    getAnalyticsAttributes({ ...signedIn, organization: null })
  ).toMatchObject({ plan: undefined, role: undefined });
});
