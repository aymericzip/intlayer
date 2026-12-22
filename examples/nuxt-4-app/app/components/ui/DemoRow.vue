<script setup lang="ts">
/**
 * One line of a demo: the API on the left, its live result (default slot) on
 * the right.
 */
import CodeBlock from './CodeBlock.vue';
import { type Label, LabelText } from './label';

defineProps<{
  /** The API shown, such as `plural()`, or a content node naming it. */
  api: Label;
  /** The call that produced the result, such as `content.inbox(3)`. */
  call?: string;
}>();
</script>

<template>
  <div
    class="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[minmax(0,20rem)_1fr] sm:gap-6"
  >
    <div class="min-w-0">
      <code class="font-mono text-xs font-medium"
        ><LabelText :label="api"
      /></code>
      <CodeBlock
        v-if="call"
        :code="call"
        class="mt-1 wrap-break-word whitespace-pre-wrap"
      />
    </div>
    <div class="min-w-0 text-sm">
      <slot />
    </div>
  </div>
</template>
