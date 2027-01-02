import { expect, it, vi } from 'bun:test';
import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { switchWorkspaceCache } from './workspaceCache';

it('drops the data of the previous workspace, displayed or not', async () => {
  const queryClient = new QueryClient();
  const fetchProjects = vi.fn(async () => 'new projects');

  queryClient.setQueryData(['session'], {
    user: { id: 'user' },
    organization: { id: 'old' },
    project: { id: 'old-project' },
  });
  queryClient.setQueryData(['organizations', undefined], 'organizations');
  queryClient.setQueryData(['dictionaries', { page: 1 }], 'old dictionaries');
  queryClient.setQueryData(['glossary'], 'old glossary');
  queryClient.setQueryData(['projects', undefined], 'old projects');

  const unsubscribe = new QueryObserver(queryClient, {
    queryKey: ['projects', undefined],
    queryFn: fetchProjects,
    staleTime: Infinity,
  }).subscribe(() => {});

  switchWorkspaceCache(queryClient, { project: null, environment: null });

  expect(queryClient.getQueryData<object>(['session'])).toEqual({
    user: { id: 'user' },
    organization: { id: 'old' },
    project: null,
    environment: null,
  });
  expect(queryClient.getQueryData<string>(['organizations', undefined])).toBe(
    'organizations'
  );
  expect(
    queryClient.getQueryData(['dictionaries', { page: 1 }])
  ).toBeUndefined();
  expect(queryClient.getQueryData(['glossary'])).toBeUndefined();
  expect(queryClient.getQueryData(['projects', undefined])).toBeUndefined();

  await vi.waitFor(() =>
    expect(queryClient.getQueryData<string>(['projects', undefined])).toBe(
      'new projects'
    )
  );
  expect(fetchProjects).toHaveBeenCalledTimes(1);

  unsubscribe();
  queryClient.clear();
});
