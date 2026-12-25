<script lang="ts" generics="Value extends string">
import ContentNode from './ContentNode.svelte';
import { cn } from './cn';
type SegmentedOption<Value extends string> = {
  value: Value;
  label: unknown;
};
type SegmentedControlProps<Value extends string> = {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  class?: string;
};
let props: SegmentedControlProps<Value> = $props();


</script>
<fieldset aria-label={props.label} class={cn(
      'inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1',
      props.class
    )}>
    {#each props.options as option}<button type="button" aria-pressed={option.value === props.value ? 'true' : 'false'} onclick={() => props.onChange(option.value)} class={cn(
          'h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
          option.value === props.value
            ? 'bg-foreground/10 text-foreground'
            : 'text-neutral hover:text-foreground'
        )}>
        <ContentNode node={option.label} />
      </button>{/each}
  </fieldset>
