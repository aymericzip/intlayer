<script setup lang="ts">
import LocaleSwitcher from '@components/LocaleSwitcher.vue';
import { LocalizedLink } from '@components/LocalizedLink';
import { useI18nHTMLAttributes } from '@composables/useI18nHTMLAttributes';
import { Suspense } from 'vue';
import { useRewriteURL } from 'vue-intlayer';

// Apply HTML language attributes based on current locale
useI18nHTMLAttributes();
useRewriteURL();
</script>

<template>
  <div>
    <nav>
      <LocalizedLink to="/">Root</LocalizedLink>
      <LocalizedLink to="/home">Home</LocalizedLink>
      <LocalizedLink to="/tests">Test</LocalizedLink>
      <LocaleSwitcher />
    </nav>

    <RouterView v-slot="{ Component }">
      <Suspense>
        <template #default>
          <component :is="Component" />
        </template>
        <template #fallback> Loading... </template>
      </Suspense>
    </RouterView>
  </div>
</template>

<style>
nav {
  position: fixed;
  width: 100%;
  display: flex;
  justify-content: center;
  top: 0;
  left: 0;
  gap: 2rem;
  margin-top: 1rem;
}
</style>
