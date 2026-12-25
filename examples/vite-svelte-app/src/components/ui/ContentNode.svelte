<script lang="ts">
import type { Component } from 'svelte';

type ContentNodeProps = {
  /** A node read from `useIntlayer`, or a plain value. */
  node: unknown;
};
let { node }: ContentNodeProps = $props();

// A node is a component: rendered as one, the visual editor can select it.
// `{node}` would only print its text. A dynamic dictionary that still loads is
// empty: printed as text, so hydration can replace the server content.
const Node = $derived(
  typeof node === 'function' && String(node) !== ''
    ? (node as Component)
    : undefined
);
</script>

{#if Node}<Node />{:else}{node}{/if}
