<script setup lang="ts">
/**
 * Gives the app's Intlayer provider again to the children, with another
 * ambient variant: what `app.use(intlayer, { variant })` sets for the whole
 * app, scoped to a subtree.
 */
import { computed, inject, provide } from 'vue';
import { INTLAYER_SYMBOL, type IntlayerProvider } from 'vue-intlayer';

const props = defineProps<{ variant: string }>();

const parentProvider = inject<IntlayerProvider>(INTLAYER_SYMBOL);

if (parentProvider) {
  provide<IntlayerProvider>(INTLAYER_SYMBOL, {
    ...parentProvider,
    variant: computed(() => props.variant),
  });
}
</script>

<template>
  <slot />
</template>
