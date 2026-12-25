<script lang="ts">
import ContentNode from './ContentNode.svelte';
import CodeBlock from './CodeBlock.svelte';
import { type CodeLanguage } from './highlighter';
type SetupStep = {
  /** Stable key of the step, such as `install`. */
  id: string;
  label: unknown;
  code?: string;
  language?: CodeLanguage;
};
let props: { steps: readonly SetupStep[] } = $props();


</script>
<ol class="flex flex-col gap-4">
    {#each props.steps as { label, code, language }, stepIndex}<li class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm">
        <span class="font-mono text-xs leading-5 text-neutral tabular-nums">
          {stepIndex + 1}
        </span>
        <div class="min-w-0">
          <p class="leading-5"><ContentNode node={label} /></p>
          {#if code}<CodeBlock code={code} language={language} class="mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5" />{/if}
        </div>
      </li>{/each}
  </ol>
