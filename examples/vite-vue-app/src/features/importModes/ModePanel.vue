<script setup lang="ts">
/** One import mode: the content it loads and the requests it makes. */
import { useIntlayer } from 'vue-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import RequestList from './RequestList.vue';
import type { ModeDictionaryKey } from './useDictionaryRequests';

defineProps<{
  mode: 'static' | 'dynamic' | 'fetch';
  dictionaryKey: ModeDictionaryKey;
}>();

const content = useIntlayer('import-modes-card');
</script>

<template>
  <Panel>
    <template #title>
      <CodeBlock inline language="typescript" :code="`importMode: '${mode}'`" />
    </template>
    <!-- Dynamic and fetched dictionaries are awaited by their component -->
    <Suspense>
      <slot />
      <template #fallback>
        <p class="text-sm text-neutral"><content.loading /></p>
      </template>
    </Suspense>
    <RequestList :dictionary-key="dictionaryKey" />
  </Panel>
</template>
