<script setup lang="ts">
/**
 * A bordered sub-section of a card. The heading is the `title` prop, or the
 * `title` slot for a rich one. `class` falls through to the panel.
 */
import { type Label, LabelText } from './label';

defineProps<{
  /** Small heading of the panel: a string or a content node. */
  title?: Label;
}>();
</script>

<template>
  <div class="rounded-xl border border-border bg-card p-4">
    <div
      v-if="title || $slots.title"
      class="mb-3 text-xs font-medium text-neutral"
    >
      <slot name="title"><LabelText v-if="title" :label="title" /></slot>
    </div>
    <slot />
  </div>
</template>
