import { onMount } from 'svelte';
import { writable } from 'svelte/store';

/** Keep the pre-rendered value until the browser has hydrated the page. */
export const useBrowserValue = <Value>(
  readValue: () => Value,
  serverValue: Value,
  subscribe?: (onChange: () => void) => () => void
) => {
  const value = writable(serverValue);
  onMount(() => {
    const update = () => value.set(readValue());
    update();
    return subscribe?.(update);
  });
  return value;
};
