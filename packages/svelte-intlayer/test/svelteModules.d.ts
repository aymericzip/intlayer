/**
 * Lets plain TypeScript resolve the `.svelte` imports, which `svelte` no longer
 * declares. Kept out of `src`, so it is neither published nor read by
 * `svelte-check`, which knows the real type of each component.
 */
declare module '*.svelte' {
  import type { Component } from 'svelte';

  // oxlint-disable-next-line typescript/no-explicit-any -- each component has its own props and exports
  const component: Component<any, any>;
  export default component;
}
