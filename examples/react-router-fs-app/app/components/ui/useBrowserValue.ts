import { useSyncExternalStore } from 'react';

type Unsubscribe = () => void;

const subscribeToNothing = (): Unsubscribe => () => {};

/**
 * Reads a value that only exists in the browser (`localStorage`, the theme of
 * `<html>`, the frame of the page). The HTML of the server and the first client
 * render use `serverValue`, so hydration matches, then React switches to the
 * browser value.
 */
export const useBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe: (onChange: () => void) => Unsubscribe = subscribeToNothing
): Value => useSyncExternalStore(subscribe, readValue, () => serverValue);
