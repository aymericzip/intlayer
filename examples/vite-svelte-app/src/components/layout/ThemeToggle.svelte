<script lang="ts">
import { useIntlayer } from 'svelte-intlayer';
import Icon from '../ui/Icon.svelte';
import { useBrowserValue } from '../ui/useBrowserValue';
type Theme = 'light' | 'dark';
const THEME_STORAGE_KEY = 'theme';
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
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

  const dictionary = useIntlayer('showcase');
const { header } = $derived($dictionary);
  // The pre-rendered HTML has no theme: the icon follows it after hydration
  const theme = useBrowserValue(readTheme, 'dark', subscribeToTheme);

  

</script>
<button type="button" aria-label={header.themeToggleLabel.value} title={header.themeToggleLabel.value} onclick={() => applyTheme($theme === 'dark' ? 'light' : 'dark')} class="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground">
      {#if $theme === 'dark'}<Icon name="SunIcon" />{:else}<Icon name="MoonIcon" />{/if}
    </button>
