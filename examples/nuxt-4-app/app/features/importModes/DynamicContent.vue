<script setup lang="ts">
/**
 * The build loads this dictionary on demand. The `await` keeps its text in
 * the pre-rendered HTML: the async plugin of vite-intlayer only adds it for
 * the global `importMode`, not for a per-dictionary one.
 */
import { useIntlayer } from 'vue-intlayer';

const content = await useIntlayer('import-mode-dynamic');
</script>

<template>
  <p class="text-sm"><content.description /></p>
</template>
