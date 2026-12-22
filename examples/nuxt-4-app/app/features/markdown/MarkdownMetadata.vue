<script setup lang="ts">
/**
 * The front matter of the Markdown node, one line per field. Kept apart from
 * the demo: a file that reads `content.article.metadata` and also renders
 * `content.article` keeps only the metadata once purged.
 */
import { type Component, computed } from 'vue';
import { useIntlayer } from 'vue-intlayer';

const content = useIntlayer('markdown-card');

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** A text or number field is a node, rendered as a component. */
const isNode = (value: unknown): value is Component =>
  typeof value === 'function';

// Rebuilt on a locale switch: the values are the nodes of the new locale
const metadataEntries = computed(() => {
  const metadata: unknown = content.article.metadata;

  return Object.entries(isRecord(metadata) ? metadata : {}).map(
    ([field, value]) => ({ field, value })
  );
});
</script>

<template>
  <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
    <div v-for="entry in metadataEntries" :key="entry.field" class="contents">
      <dt class="font-mono text-xs text-neutral">metadata.{{ entry.field }}</dt>
      <dd>
        <component :is="entry.value" v-if="isNode(entry.value)" />
        <!-- Lists and objects, such as `tags`, as JSON -->
        <template v-else>{{ JSON.stringify(entry.value) }}</template>
      </dd>
    </div>
  </dl>
</template>
