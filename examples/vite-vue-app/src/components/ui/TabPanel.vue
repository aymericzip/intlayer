<script setup lang="ts">
/**
 * One panel of a tab group. Every panel is rendered and the inactive ones are
 * only `hidden`, so the content of each tab stays in the HTML for crawlers and
 * AI agents. `class` falls through to the panel.
 */
defineProps<{ isActive: boolean }>();
</script>

<template>
  <div :hidden="!isActive">
    <slot />
  </div>
</template>
