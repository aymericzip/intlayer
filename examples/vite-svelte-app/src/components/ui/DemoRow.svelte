<script lang="ts">
import ContentNode from './ContentNode.svelte';
import CodeBlock from './CodeBlock.svelte';
import type { Snippet } from 'svelte';
type DemoRowProps = {
  /** The API shown, such as `plural()`. */
  api: unknown;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
  children: Snippet;
};
let props: DemoRowProps = $props();


</script>
<div class="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6">
    <div class="min-w-0">
      {#if typeof props.api === 'string'}<CodeBlock inline class="text-xs font-medium" code={props.api} />{:else}<code dir="ltr" class="font-mono text-xs font-medium">
          <ContentNode node={props.api} />
        </code>{/if}
      {#if props.call}<CodeBlock code={props.call} class="mt-1 wrap-break-word whitespace-pre-wrap" />{/if}
    </div>
    <div class="min-w-0 text-sm">{@render props.children()}</div>
  </div>
