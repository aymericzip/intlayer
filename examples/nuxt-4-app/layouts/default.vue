<script setup lang="ts">
import LocaleSwitcher from '~/components/LocaleSwitcher.vue';
import LocalizedLink from '~/components/LocalizedLink';
</script>

<template>
  <div>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <slot />
    </main>

    <LocalizedLink to="/">Home</LocalizedLink>
    <LocalizedLink to="/about">About</LocalizedLink>
  </div>
</template>
