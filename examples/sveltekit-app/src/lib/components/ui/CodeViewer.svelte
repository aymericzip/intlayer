<script lang="ts">
import { cn } from './cn';
import CodeBlock from './CodeBlock.svelte';
import { getLanguageFromFileName } from './CodeBlock.svelte';
import Icon from './Icon.svelte';
import TabPanel from './TabPanel.svelte';
export type SourceFile = {
  /** Path shown in the tab, such as `contentNodes.content.ts`. */
  name: string;
  /** Raw source, usually imported with `?raw`. */
  code: string;
};
const COPY_FEEDBACK_DURATION = 1500;
let props: { sources: readonly SourceFile[] } = $props();

  let activeName = $state<string>();
  let isCopied = $state(false);
  const activeSource = () =>
    props.sources.find((source) => source.name === activeName) ??
    props.sources[0];

  

  const copyActiveSource = async () => {
    await navigator.clipboard.writeText(activeSource().code);
    (isCopied = true);
    setTimeout(() => (isCopied = false), COPY_FEEDBACK_DURATION);
  };

  

</script>
<div class="overflow-hidden rounded-xl border border-border bg-card">
      <div class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5">
        {#each props.sources as source}<button type="button" onclick={() => (activeName = source.name)} class={cn(
              'h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-mono text-xs transition-colors',
              source.name === activeSource().name
                ? 'bg-foreground/10 text-foreground'
                : 'text-neutral hover:text-foreground'
            )}>
            {source.name}
          </button>{/each}
        <button type="button" onclick={copyActiveSource} aria-label="Copy" class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground">
          {#if isCopied}<Icon name="CheckIcon" />{:else}<Icon name="CopyIcon" />{/if}
        </button>
      </div>
      {#each props.sources as source}<TabPanel isActive={source === activeSource()}>
          <CodeBlock code={source.code.trimEnd()} language={getLanguageFromFileName(source.name)} hasHangingIndent={false} class="max-h-128 overflow-auto p-4 leading-5" />
        </TabPanel>{/each}
    </div>
