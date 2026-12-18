import { setLiveConnectionActive } from '@intlayer/core/live';
import { useEffect } from 'react';
import { AppState } from 'react-native';

/**
 * Pauses the polling of `intlayer live` while the app is in the background,
 * and refreshes at once when it comes back. A no-op when live sync is off
 * (build-time flag).
 */
export const useLiveConnectionAppState = (): void => {
  useEffect(() => {
    if (process.env.INTLAYER_LIVE_SYNC === 'false') return;

    const subscription = AppState.addEventListener('change', (state) =>
      setLiveConnectionActive(state === 'active')
    );

    return () => subscription.remove();
  }, []);
};
