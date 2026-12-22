<script setup lang="ts">
/** A short message about the state of a demo, such as a missing setup. */
import { cn } from './cn';

type NoticeTone = 'info' | 'success' | 'warning' | 'error';

withDefaults(defineProps<{ tone?: NoticeTone }>(), { tone: 'info' });

const TONE_DOT_CLASS_NAMES: Record<NoticeTone, string> = {
  info: 'bg-neutral',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
};
</script>

<template>
  <div
    class="flex gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6"
  >
    <span
      aria-hidden="true"
      :class="
        cn('mt-2.5 size-1.5 shrink-0 rounded-full', TONE_DOT_CLASS_NAMES[tone])
      "
    />
    <div class="min-w-0">
      <slot />
    </div>
  </div>
</template>
