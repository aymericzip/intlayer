<script setup lang="ts">
/** Switches the `data-theme` attribute of `<html>` and remembers it. */
import { useIntlayer } from 'vue-intlayer';
import Icon from '../ui/Icon.vue';
import { useBrowserValue } from '../ui/useBrowserValue';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/** Theme set by the inline script of `nuxt.config.ts` before the first paint. */
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

/** Follows changes of `data-theme` on `<html>`. */
const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  return () => observer.disconnect();
};

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
};

const content = useIntlayer('showcase');
// The pre-rendered HTML has no theme: the icon follows it after hydration
const theme = useBrowserValue(readTheme, 'dark', subscribeToTheme);
</script>

<template>
  <button
    type="button"
    :aria-label="content.header.themeToggleLabel.value"
    :title="content.header.themeToggleLabel.value"
    class="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
    @click="applyTheme(theme === 'dark' ? 'light' : 'dark')"
  >
    <Icon :name="theme === 'dark' ? 'SunIcon' : 'MoonIcon'" />
  </button>
</template>
