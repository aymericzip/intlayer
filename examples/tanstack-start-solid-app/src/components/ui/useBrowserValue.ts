import { createEffect, createSignal, untrack } from 'solid-js';

/** Keep the pre-rendered value until hydration finishes. */
export const useBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe?: (onChange: () => void) => () => void
) => {
  const [value, setValue] = createSignal(() => serverValue);
  createEffect(
    () => undefined,
    () => {
      // Read on purpose outside tracking: `subscribe` drives the updates
      const update = () => setValue(() => untrack(readValue));
      update();
      return subscribe?.(update);
    }
  );
  return value;
};
