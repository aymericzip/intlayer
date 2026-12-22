<script setup lang="ts">
/**
 * Every icon of the showcase, picked with `name`. Line icons are 16px and
 * drawn in the current color; attributes such as `width`, `height` or
 * `class` are passed to the `<svg>`. Arrows mirror on right-to-left pages.
 * `IntlayerMark` is the three bars of intlayer.org, `VueMark` the Vue
 * chevrons, both in the current color.
 *
 * @example <Icon name="ArrowUpRightIcon" width="14" height="14" />
 */
import { computed } from 'vue';

export type IconName =
  | 'ArrowUpRightIcon'
  | 'ArrowRightIcon'
  | 'SunIcon'
  | 'MoonIcon'
  | 'GlobeIcon'
  | 'ChevronDownIcon'
  | 'CheckIcon'
  | 'CopyIcon'
  | 'InfoIcon'
  | 'IntlayerMark'
  | 'VueMark';

const props = defineProps<{ name: IconName }>();

/** Mirrors an arrow on right-to-left pages (Arabic, Hebrew). */
const DIRECTIONAL_CLASS_NAME = 'rtl:-scale-x-100';

const lineIconClassName = computed(() =>
  props.name.startsWith('Arrow') ? DIRECTIONAL_CLASS_NAME : undefined
);
</script>

<template>
  <svg
    v-if="name === 'IntlayerMark'"
    viewBox="0 0 480 448"
    width="18"
    height="17"
    fill="currentColor"
    aria-hidden="true"
  >
    <rect x="5" y="1" width="335" height="90" rx="45" />
    <rect x="5" y="176" width="470" height="90" rx="45" />
    <rect x="5" y="349" width="270" height="90" rx="45" />
  </svg>
  <svg
    v-else-if="name === 'VueMark'"
    viewBox="0 0 261.76 226.69"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M161.1 0 130.87 52.35 100.65 0H0l130.87 226.69L261.75 0Z" />
    <path
      d="M161.1 0 130.87 52.35 100.65 0H52.35l78.52 136.01L209.4 0Z"
      opacity="0.55"
    />
  </svg>
  <svg
    v-else
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    :class="lineIconClassName"
  >
    <path v-if="name === 'ArrowUpRightIcon'" d="M7 17 17 7M7 7h10v10" />
    <path v-else-if="name === 'ArrowRightIcon'" d="M5 12h14M13 6l6 6-6 6" />
    <template v-else-if="name === 'SunIcon'">
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
      />
    </template>
    <path
      v-else-if="name === 'MoonIcon'"
      d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"
    />
    <template v-else-if="name === 'GlobeIcon'">
      <circle cx="12" cy="12" r="10" />
      <path
        d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"
      />
    </template>
    <path v-else-if="name === 'ChevronDownIcon'" d="m6 9 6 6 6-6" />
    <path v-else-if="name === 'CheckIcon'" d="M20 6 9 17l-5-5" />
    <template v-else-if="name === 'CopyIcon'">
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </template>
    <template v-else-if="name === 'InfoIcon'">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4M12 8h.01" />
    </template>
  </svg>
</template>
