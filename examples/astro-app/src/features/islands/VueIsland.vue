<script setup lang="ts">
import type { LocalesValues } from 'intlayer';
import { getCurrentInstance, ref } from 'vue';
import { installIntlayer, useIntlayer } from 'vue-intlayer';
import {
  ISLAND_BUTTON_CLASS_NAME,
  ISLAND_CLASS_NAME,
} from './islandClassNames';

const props = defineProps<{ locale: LocalesValues }>();

// Astro creates one Vue app per island: the plugin takes the locale of the page
const app = getCurrentInstance()?.appContext.app;

if (app) installIntlayer(app, { locale: props.locale });

const content = useIntlayer('islands-demo');
const count = ref(0);
</script>

<template>
  <div :class="ISLAND_CLASS_NAME">
    <span><component :is="content.counter({ count })" /></span>
    <button type="button" :class="ISLAND_BUTTON_CLASS_NAME" @click="count++">
      <component :is="content.increment" />
    </button>
  </div>
</template>
