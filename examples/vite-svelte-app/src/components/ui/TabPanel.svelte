<script lang="ts">
import type { Snippet } from 'svelte';
type TabPanelProps = {
  isActive: boolean;
  class?: string;
  children: Snippet;
};
let props: TabPanelProps = $props();


</script>
<div hidden={!props.isActive} class={props.class}>
    {@render props.children()}
  </div>
