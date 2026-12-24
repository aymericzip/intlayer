import { useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const isReducedMotionPreferred = (): boolean =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches;

const subscribe = (onChange: () => void) => {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', onChange);

  return () => mediaQuery.removeEventListener('change', onChange);
};

/** Whether the visitor asks for less motion. False on the server. */
export const useReducedMotion = (): boolean =>
  useSyncExternalStore(subscribe, isReducedMotionPreferred, () => false);
