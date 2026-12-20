import react, { useEffect, useState } from 'react';

type Subscribe = (onStoreChange: () => void) => () => void;

/**
 * React 16/17: renders the server snapshot until mounted (as hydration
 * does), then the current one, rendered again on each change.
 */
const useSyncExternalStoreFallback = <Snapshot>(
  subscribe: Subscribe,
  getSnapshot: () => Snapshot,
  getServerSnapshot?: () => Snapshot
): Snapshot => {
  const [isMounted, setIsMounted] = useState(false);
  const [, setRenderCount] = useState(0);

  useEffect(() => {
    const renderOnChange = () => setRenderCount((count) => count + 1);
    const unsubscribe = subscribe(renderOnChange);

    // The point of the fallback: render the client snapshot once mounted
    // oxlint-disable-next-line react/set-state-in-effect -- React 16/17 have no useSyncExternalStore
    setIsMounted(true);
    // A change may have landed between the render and the subscription
    renderOnChange();

    return unsubscribe;
  }, [subscribe]);

  return !isMounted && getServerSnapshot ? getServerSnapshot() : getSnapshot();
};

/**
 * `useSyncExternalStore` of React 18+, or a fallback for React 16/17.
 * Resolved once at load.
 */
export const useSyncExternalStoreCompat: <Snapshot>(
  subscribe: Subscribe,
  getSnapshot: () => Snapshot,
  getServerSnapshot?: () => Snapshot
) => Snapshot = react.useSyncExternalStore ?? useSyncExternalStoreFallback;
