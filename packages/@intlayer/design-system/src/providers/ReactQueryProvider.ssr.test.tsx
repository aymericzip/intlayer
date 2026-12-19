// @vitest-environment node

import { afterEach, describe, expect, test, vi } from 'bun:test';
import { getQueryClient } from './ReactQueryProvider';

describe('getQueryClient on the server', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('forces an infinite gcTime, per-query overrides included', () => {
    const queryClient = getQueryClient();

    const options = queryClient.defaultQueryOptions({
      queryKey: ['session'],
      gcTime: 30 * 60 * 1000,
    });

    expect(options.gcTime).toBe(Infinity);
  });

  test('schedules no garbage-collection timer for a query built during render', () => {
    vi.useFakeTimers();
    const queryClient = getQueryClient();

    queryClient
      .getQueryCache()
      .build(queryClient, { queryKey: ['analytics'], gcTime: 60_000 });

    expect(vi.getTimerCount()).toBe(0);
  });
});
