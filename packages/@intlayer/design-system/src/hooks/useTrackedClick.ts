'use client';

import type { MouseEventHandler } from 'react';
import { useTracker } from 'react-intlayer/analytics';

/**
 * Click handler that tracks a goal, then runs the original handler.
 *
 * @param signal - Goal to track. Without it, `onClick` is returned unchanged.
 * @param onClick - Original click handler.
 */
export const useTrackedClick = <ClickedElement extends Element>(
  signal?: string,
  onClick?: MouseEventHandler<ClickedElement>
): MouseEventHandler<ClickedElement> | undefined => {
  const { track } = useTracker();

  if (!signal) return onClick;

  return (event) => {
    track(signal);
    onClick?.(event);
  };
};
