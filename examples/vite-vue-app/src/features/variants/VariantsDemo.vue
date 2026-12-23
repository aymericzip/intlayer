<script setup lang="ts">
/** Named, object and ambient variants. */
import AmbientVariant from './AmbientVariant.vue';
import NamedVariants from './NamedVariants.vue';
import ObjectVariants from './ObjectVariants.vue';
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-3">
    <NamedVariants />
    <ObjectVariants />
    <AmbientVariant />
  </div>
</template>
