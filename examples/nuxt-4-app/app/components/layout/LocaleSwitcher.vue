<script setup lang="ts">
/**
 * Lists the locales with `localeMap`, each named in its own language and in
 * the current one. Choosing a locale navigates to its localized URL; the
 * route guard then hands the new locale to the Intlayer client.
 */
import { getLocaleName, type LocalesValues, localeMap } from 'intlayer';
import { onUnmounted, ref, watch } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import Icon from '../ui/Icon.vue';
import { useLocaleSwitch } from './useLocaleSwitch';

const content = useIntlayer('showcase');
const { locale: currentLocale, setLocale } = useLocaleSwitch();

const isOpen = ref(false);
const containerRef = ref<HTMLDivElement>();
const locales = localeMap(({ locale }) => locale);

const closeOnOutsideClick = (event: MouseEvent) => {
  if (!containerRef.value?.contains(event.target as Node)) {
    isOpen.value = false;
  }
};
const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isOpen.value = false;
};

const removeListeners = () => {
  document.removeEventListener('mousedown', closeOnOutsideClick);
  document.removeEventListener('keydown', closeOnEscape);
};

// Listens to the document only while the menu is open
watch(isOpen, (isMenuOpen) => {
  if (!isMenuOpen) return removeListeners();

  document.addEventListener('mousedown', closeOnOutsideClick);
  document.addEventListener('keydown', closeOnEscape);
});

onUnmounted(removeListeners);

const chooseLocale = (locale: LocalesValues) => {
  setLocale(locale);
  isOpen.value = false;
};
</script>

<template>
  <div ref="containerRef" class="relative">
    <button
      type="button"
      :aria-expanded="isOpen"
      :aria-label="content.header.localeSwitcherLabel.value"
      class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
      @click="isOpen = !isOpen"
    >
      <Icon name="GlobeIcon" class="text-neutral" />
      {{ getLocaleName(currentLocale) }}
      <Icon
        name="ChevronDownIcon"
        :class="[
          'text-neutral transition-transform duration-150 ease-out',
          isOpen && 'rotate-180',
        ]"
      />
    </button>

    <ul
      v-if="isOpen"
      class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
    >
      <li v-for="locale in locales" :key="locale">
        <button
          type="button"
          :lang="locale"
          :aria-current="locale === currentLocale ? 'true' : undefined"
          :aria-label="`${content.header.localeSwitcherLabel.value} ${locale}`"
          class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
          @click="chooseLocale(locale)"
        >
          <span class="flex-1">
            <span class="block text-sm">{{ getLocaleName(locale) }}</span>
            <span class="block text-xs text-neutral">
              {{ getLocaleName(locale, currentLocale) }}
            </span>
          </span>
          <span class="font-mono text-xs text-neutral">{{ locale }}</span>
          <Icon
            v-if="locale === currentLocale"
            name="CheckIcon"
            class="text-accent"
          />
        </button>
      </li>
    </ul>
  </div>
</template>
