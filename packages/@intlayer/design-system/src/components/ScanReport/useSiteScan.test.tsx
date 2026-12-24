import { describe, expect, it, vi } from 'bun:test';
import { act, renderHook } from '@testing-library/react';

const scanSignals: AbortSignal[] = [];

vi.mock('../../api/useIntlayerAPI', () => ({
  useAuditAPI: () => ({
    scanUrl: (_body: unknown, { signal }: { signal: AbortSignal }) => {
      scanSignals.push(signal);
      return new Promise<void>((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason));
      });
    },
  }),
}));

const { useSiteScan } = await import('./useSiteScan');

describe('useSiteScan', () => {
  it('cancels the running scan when the page is left', async () => {
    const { result, unmount } = renderHook(() => useSiteScan());

    let scanPromise: ReturnType<typeof result.current.scan> | undefined;
    act(() => {
      scanPromise = result.current.scan('https://example.com');
    });

    expect(result.current.isScanning).toBe(true);
    expect(scanSignals[0]?.aborted).toBe(false);

    unmount();

    expect(scanSignals[0]?.aborted).toBe(true);
    expect(await scanPromise).toBeNull();
  });
});
