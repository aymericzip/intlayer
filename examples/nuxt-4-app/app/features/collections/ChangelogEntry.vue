<script setup lang="ts">
/** Detail page: one item of the collection, by its id. */
import { useIntlayer } from 'vue-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.vue';

const props = defineProps<{ itemId: string }>();

// A getter keeps the selector reactive: a new id reads another item
const entry = useIntlayer('changelog', () => ({ item: props.itemId }));
</script>

<template>
  <article v-if="entry">
    <CodeBlock
      :code="`useIntlayer('changelog', { item: '${itemId}' })`"
      class="mb-3 wrap-break-word whitespace-pre-wrap"
    />
    <h3 class="text-lg font-medium"><entry.title /></h3>
    <p class="mt-1 text-sm text-neutral"><entry.summary /></p>
    <div class="prose-content mt-3 border-t border-border pt-3">
      <entry.body />
    </div>
  </article>
</template>
