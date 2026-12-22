<script setup lang="ts">
/**
 * Root of the app: the page of the matched locale route, in a `Suspense`.
 * With dynamic dictionaries, the build turns the setup of every component that
 * calls `useIntlayer` into an async one, which Vue renders only under a
 * `Suspense`. On first load it keeps the pre-rendered HTML until the
 * dictionaries are there.
 */
import { RouterView } from 'vue-router';
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Suspense>
      <component :is="Component" />
    </Suspense>
  </RouterView>
</template>
