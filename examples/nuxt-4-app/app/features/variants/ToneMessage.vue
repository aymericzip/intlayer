<script setup lang="ts">
/** Reads `tone-message` without a selector: the provider's variant applies. */
import { useIntlayer } from 'vue-intlayer';

const message = useIntlayer('tone-message');
</script>

<template>
  <div class="mt-3 rounded-lg border border-border p-4">
    <p class="text-sm"><message.greeting /></p>
    <button
      type="button"
      class="mt-2 rounded-lg border border-border px-3 py-1 text-xs"
    >
      <message.action />
    </button>
  </div>
</template>
