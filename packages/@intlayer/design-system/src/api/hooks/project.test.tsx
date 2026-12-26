import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { FC, PropsWithChildren } from 'react';
import { useRefreshVisitedProject } from './project';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
const wrapper: FC<PropsWithChildren> = ({ children }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const getSession = () => ({
  user: { id: 'user' },
  project: { id: 'project', name: 'Project', imageUrl: 'old.jpg' },
});
const capture = { imageUrl: 'new.jpg', framework: 'solid' };
const fetchMock = vi.fn(async () => Response.json({ data: capture }));

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  queryClient.setQueryData(['session'], getSession());
});

afterEach(() => {
  fetchMock.mockClear();
  queryClient.clear();
  vi.unstubAllGlobals();
});

it('patches the session project with the new capture', async () => {
  const { result, unmount } = renderHook(() => useRefreshVisitedProject(), {
    wrapper,
  });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(queryClient.getQueryData<object>(['session'])).toEqual({
    ...getSession(),
    project: { ...getSession().project, ...capture },
  });
  unmount();
});

it('leaves a project selected meanwhile untouched', async () => {
  const otherSession = { ...getSession(), project: { id: 'other' } };
  fetchMock.mockImplementationOnce(async () => {
    queryClient.setQueryData(['session'], otherSession);
    return Response.json({ data: capture });
  });
  const { unmount } = renderHook(() => useRefreshVisitedProject(), { wrapper });

  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  await waitFor(() => expect(queryClient.isFetching()).toBe(0));

  expect(
    queryClient.getQueryData<{ project: { id: string } }>(['session'])?.project
      .id
  ).toBe('other');
  unmount();
});
