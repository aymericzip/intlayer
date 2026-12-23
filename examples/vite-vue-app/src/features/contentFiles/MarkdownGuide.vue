<script setup lang="ts">
/**
 * Body of the `.content.md` file, rendered as one node. It has its own
 * component: when the component that renders the node also reads
 * `metadata`, the build purge keeps only `metadata`.
 */
import { useIntlayer } from 'vue-intlayer';

const guide = useIntlayer('markdown-file-demo');
</script>

<template>
  <component :is="guide" />
</template>
