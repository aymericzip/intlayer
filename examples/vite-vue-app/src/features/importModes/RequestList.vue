<script setup lang="ts">
/** Requests the browser made for one dictionary. */
import { useIntlayer } from 'vue-intlayer';
import {
  type ModeDictionaryKey,
  REQUEST_MATCHERS,
  useDictionaryRequests,
} from './useDictionaryRequests';

const props = defineProps<{ dictionaryKey: ModeDictionaryKey }>();

const content = useIntlayer('import-modes-card');
const requestPaths = useDictionaryRequests(
  REQUEST_MATCHERS[props.dictionaryKey]
);
</script>

<template>
  <div class="mt-4 border-t border-border pt-3">
    <div class="mb-1.5 text-xs text-neutral"><content.requests /></div>
    <div v-if="requestPaths.length === 0" class="text-xs text-neutral">
      <content.noRequest />
    </div>
    <ul v-else class="space-y-1 font-mono text-xs">
      <li v-for="path in requestPaths" :key="path" class="wrap-break-word">
        GET {{ path }}
      </li>
    </ul>
  </div>
</template>
