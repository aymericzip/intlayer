<script setup lang="ts">
/** `useIntlayer` is the same call in every mode: only the build differs. */
import { useIntlayer } from 'vue-intlayer';

const content = useIntlayer('import-mode-static');
</script>

<template>
  <p class="text-sm"><content.description /></p>
</template>
