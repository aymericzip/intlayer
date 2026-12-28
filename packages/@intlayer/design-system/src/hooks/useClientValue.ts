'use client';

import { useSyncExternalStore } from 'react';

const subscribeToNothing = () => () => {};

/**
 * Reads a value only the browser knows, without a hydration mismatch: the
 * server value is rendered first, then the client one. A component mounted
 * after the hydration gets the client value from its first render.
 *
 * @param getClientValue - Reads the value. Must return a stable reference.
 * @param serverValue - Value rendered on the server and while hydrating.
 *
 * @example
 * const isDesktopApp = useClientValue(() => Boolean(window.electron), false);
 */
export const useClientValue = <TValue>(
  getClientValue: () => TValue,
  serverValue: TValue
): TValue =>
  useSyncExternalStore(subscribeToNothing, getClientValue, () => serverValue);
