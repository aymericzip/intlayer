import { expect, it, mock, onTestFinished, vi } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { FC, PropsWithChildren } from 'react';

const getSession = vi.fn();
const authLibrary = await import('../../libs/auth');

mock.module('../../libs/auth', () => ({
  ...authLibrary,
  getAuthAPI: () => ({ getSession }),
}));

const { useSession } = await import('./useSession');

const renderSession = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper: FC<PropsWithChildren> = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result, unmount } = renderHook(() => useSession(), { wrapper });

  onTestFinished(() => {
    unmount();
    queryClient.clear();
    getSession.mockReset();
  });

  return { result, queryClient };
};

it.each([
  ['answers without a session', { data: null, error: null }],
  ['refuses the session', { data: null, error: { status: 401 } }],
])('reports a signed-out user when the backend %s', async (_, answer) => {
  getSession.mockResolvedValue(answer);
  const { result } = renderSession();

  await waitFor(() => expect(result.current.session).toBeNull());
});

it.each([[429], [503]])('keeps the session unknown on a %i', async (status) => {
  getSession.mockResolvedValue({ data: null, error: { status } });
  const { result, queryClient } = renderSession();

  await waitFor(() =>
    expect(queryClient.getQueryState(['session'])?.status).toBe('error')
  );
  expect(result.current.session).toBeUndefined();
});
