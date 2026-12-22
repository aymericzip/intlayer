<script setup lang="ts">
/** A small colored dot: green when `isActive`, grey otherwise. */
defineProps<{ isActive: boolean }>();
</script>

<template>
  <span
    aria-hidden="true"
    :class="[
      'inline-block size-2 shrink-0 rounded-full',
      isActive ? 'bg-success' : 'bg-neutral/50',
    ]"
  />
</template>
