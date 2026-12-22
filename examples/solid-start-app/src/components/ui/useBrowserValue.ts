import { type Accessor, createSignal, onCleanup, onMount } from 'solid-js';

/**
 * A value only the browser knows (`localStorage`, `window`, the theme): the
 * server value during the server render and the hydration, the browser value
 * once mounted. `subscribe` keeps it up to date.
 */
export const useBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe?: (onChange: () => void) => () => void
): Accessor<Value> => {
  const [value, setValue] = createSignal<Value>(serverValue);

  onMount(() => {
    // The updater form stores a function value as is
    const update = () => setValue(() => readValue());

    update();

    const unsubscribe = subscribe?.(update);

    if (unsubscribe) onCleanup(unsubscribe);
  });

  return value;
};
