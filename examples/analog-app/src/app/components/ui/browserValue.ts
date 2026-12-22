import {
  afterNextRender,
  DestroyRef,
  inject,
  type Signal,
  signal,
} from '@angular/core';

type Unsubscribe = () => void;

/**
 * Reads a value that only exists in the browser (`localStorage`, the theme of
 * `<html>`, the frame of the page). The pre-rendered HTML and the hydration
 * use `serverValue`, so they match, then the signal switches to the browser
 * value. Call it in a constructor or a field initializer.
 */
export const injectBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe?: (onChange: () => void) => Unsubscribe
): Signal<Value> => {
  const value = signal(serverValue);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const updateValue = () => value.set(readValue());

    updateValue();

    const unsubscribe = subscribe?.(updateValue);

    if (unsubscribe) destroyRef.onDestroy(unsubscribe);
  });

  return value.asReadonly();
};
