'use client';

import {
  retainLiveConnection,
  subscribeLiveState,
  takeOutdatedServerRender,
} from '@intlayer/core/live';
import { useRouter } from 'next/navigation.js';
import { type FC, useEffect } from 'react';

/** Wait before refreshing: one refresh for a burst of CMS edits. */
export const LIVE_REFRESH_DELAY_MS = 200;

/**
 * Refreshes the Server Components when the state of `intlayer live` differs
 * from the one the server rendered with (`router.refresh()`): client
 * components already follow the changes of the dictionaries they read.
 *
 * Loaded lazily in the browser, after hydration, when live sync is on.
 */
const LiveRouterRefresh: FC = () => {
  const router = useRouter();

  useEffect(() => {
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    const refreshWhenOutdated = () => {
      if (!takeOutdatedServerRender()) return;

      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => router.refresh(), LIVE_REFRESH_DELAY_MS);
    };

    const releaseConnection = retainLiveConnection();
    const unsubscribe = subscribeLiveState(refreshWhenOutdated);

    // The first state can arrive before this lazy component mounts
    refreshWhenOutdated();

    return () => {
      clearTimeout(refreshTimer);
      unsubscribe();
      releaseConnection();
    };
  }, [router]);

  return null;
};

export default LiveRouterRefresh;
