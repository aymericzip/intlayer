import { useEffect, useState } from 'preact/hooks';

type Unsubscribe = () => void;

const subscribeToNothing = (): Unsubscribe => () => {};

/**
 * Reads a value that only exists in the browser (`localStorage`, the theme of
 * `<html>`, the frame of the page). The pre-rendered HTML and the first client
 * render use `serverValue`, so hydration matches, then the effect switches to
 * the browser value and follows its changes.
 */
export const useBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe: (onChange: () => void) => Unsubscribe = subscribeToNothing
): Value => {
  const [value, setValue] = useState<Value>(serverValue);

  useEffect(() => {
    const updateValue = () => setValue(readValue);

    updateValue();

    return subscribe(updateValue);
  }, [readValue, subscribe]);

  return value;
};
