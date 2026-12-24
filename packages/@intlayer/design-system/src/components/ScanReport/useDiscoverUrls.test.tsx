import { describe, expect, it, vi } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { FC, PropsWithChildren } from 'react';

const requestSignals: AbortSignal[] = [];

vi.mock('../../api/useIntlayerAPI', () => ({
  useAuditAPI: () => ({
    discoverUrls: (_params: unknown, { signal }: { signal: AbortSignal }) => {
      requestSignals.push(signal);
      return new Promise<never>((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason));
      });
    },
  }),
}));

const { useDiscoverUrls } = await import('./useDiscoverUrls');

const queryClient = new QueryClient();
const Wrapper: FC<PropsWithChildren> = ({ children }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useDiscoverUrls', () => {
  it('cancels the request when the page is left', async () => {
    const onDiscovered = vi.fn();
    const { result, unmount } = renderHook(
      () => useDiscoverUrls(onDiscovered),
      { wrapper: Wrapper }
    );

    act(() => result.current.mutate('https://example.com'));
    await waitFor(() => expect(requestSignals).toHaveLength(1));
    expect(requestSignals[0]?.aborted).toBe(false);

    unmount();

    expect(requestSignals[0]?.aborted).toBe(true);
    expect(onDiscovered).not.toHaveBeenCalled();
  });
});
