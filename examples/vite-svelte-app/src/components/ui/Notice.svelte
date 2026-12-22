<script lang="ts">
import { cn } from './cn';
import type { Snippet } from 'svelte';
type NoticeTone = 'info' | 'success' | 'warning' | 'error';
type NoticeProps = {
  tone?: NoticeTone;
  children: Snippet;
};
const TONE_DOT_CLASS_NAMES: Record<NoticeTone, string> = {
  info: 'bg-neutral',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};
let props: NoticeProps = $props();


</script>
<div class="flex gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6">
    <span aria-hidden="true" class={cn(
        'mt-2.5 size-1.5 shrink-0 rounded-full',
        TONE_DOT_CLASS_NAMES[props.tone ?? 'info']
      )}></span>
    <div class="min-w-0">{@render props.children()}</div>
  </div>
