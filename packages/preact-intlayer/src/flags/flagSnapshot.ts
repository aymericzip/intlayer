import { getFlagStore } from '@intlayer/core/flags';
import { useEffect, useRef, useState } from 'preact/hooks';

/**
 * Renders the hydration values (those the server rendered) until mounted,
 * then the current ones, rendered again on each change.
 */
export const useFlagSnapshot = <Snapshot>(
  getSnapshot: () => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Snapshot => {
  const isMountedRef = useRef(false);
  // Only a trigger: Preact skips the render while the snapshot is unchanged
  const [, setLastSnapshot] = useState(getHydrationSnapshot);

  useEffect(() => {
    isMountedRef.current = true;

    const renderOnChange = () => setLastSnapshot(() => getSnapshot());
    const unsubscribe = getFlagStore().subscribe(renderOnChange);

    // A change may have landed between the render and the subscription
    renderOnChange();

    return unsubscribe;
  }, [getSnapshot]);

  // Set with the state update that renders the current values when they differ
  // oxlint-disable-next-line react/refs -- hydration gate, never a render input alone
  return isMountedRef.current ? getSnapshot() : getHydrationSnapshot();
};
