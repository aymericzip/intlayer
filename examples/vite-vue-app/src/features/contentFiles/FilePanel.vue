<script setup lang="ts">
/** A panel titled with the kind of file and the path of its source. */
import { type Label, LabelText } from '../../components/ui/label';
import Panel from '../../components/ui/Panel.vue';

defineProps<{
  /** Kind of file, such as a content node naming it. */
  title: Label;
  /** Path of the source, relative to the project. */
  path: string;
}>();
</script>

<template>
  <Panel class="min-w-0">
    <template #title>
      <span class="flex flex-wrap items-baseline justify-between gap-2">
        <LabelText :label="title" />
        <span dir="ltr" class="font-mono text-xs text-neutral">{{ path }}</span>
      </span>
    </template>
    <slot />
  </Panel>
</template>
