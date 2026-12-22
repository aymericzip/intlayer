<script setup lang="ts">
/** Shows the code of a `DatabaseError`, branching on `code`, never on `message`. */
import { isDatabaseError } from '@intlayer/db';
import { useIntlayer } from 'vue-intlayer';
import Notice from '../../components/ui/Notice.vue';

defineProps<{ error: unknown }>();

const content = useIntlayer('database-demo');
</script>

<template>
  <Notice tone="error">
    <template v-if="isDatabaseError(error)">
      <code class="font-mono">{{ error.code }}</code> {{ error.message }}
    </template>
    <template v-else>{{ String(error) }}</template>
    <div
      v-if="!isDatabaseError(error, 'SERVER_ONLY')"
      class="mt-1 text-xs text-neutral"
    >
      <content.errorHint />
    </div>
  </Notice>
</template>
