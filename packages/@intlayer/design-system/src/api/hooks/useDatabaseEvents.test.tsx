import { afterEach, expect, it, vi } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { FC, PropsWithChildren } from 'react';
import { useDatabaseEvents } from './database';

/** `EventSource` driven by the test. */
class FakeEventSource {
  static instances: FakeEventSource[] = [];
  onopen: (() => void) | null = null;
  close = vi.fn();

  constructor() {
    FakeEventSource.instances.push(this);
  }
}

afterEach(() => {
  FakeEventSource.instances = [];
  vi.unstubAllGlobals();
});

it('keeps the same stream when it connects', () => {
  vi.stubGlobal('EventSource', FakeEventSource);

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  queryClient.setQueryData(['session'], {
    project: { id: 'project' },
    permissions: ['databaseRecord:read'],
  });
  const wrapper: FC<PropsWithChildren> = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result, rerender, unmount } = renderHook(useDatabaseEvents, {
    wrapper,
  });

  act(() => FakeEventSource.instances[0]?.onopen?.());
  rerender();

  expect(result.current).toBe(true);
  expect(FakeEventSource.instances).toHaveLength(1);
  expect(FakeEventSource.instances[0]?.close).not.toHaveBeenCalled();

  unmount();
  expect(FakeEventSource.instances[0]?.close).toHaveBeenCalledTimes(1);
  queryClient.clear();
});
