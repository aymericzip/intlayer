<script lang="ts">
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
  localeMap,
} from 'intlayer';
import { setupIntlayer } from 'svelte-intlayer';
import { untrack } from 'svelte';
import App from './App.svelte';
import NotFound from './components/layout/NotFound.svelte';

let { pathname }: { pathname: string } = $props();
// The default language has no prefix.
const routes = localeMap(({ locale, urlPrefix }) => ({
  locale,
  path: urlPrefix || '/',
}));
const route = untrack(() =>
  routes.find(({ path }) => path === pathname)
);
// Any other path is the 404 page, in the locale of its prefix: `/fr/nope`
const locale = untrack(
  () => route?.locale ?? getLocaleFromPath(pathname) ?? defaultLocale
);
const intlayer = setupIntlayer(locale);

/** Browser Back and Forward move between locales of the same view. */
const syncLocaleFromPath = () => {
  intlayer.setLocale(getLocaleFromPath(location.pathname) ?? defaultLocale);
};

$effect(() => {
  document.documentElement.lang = getLocaleLang(intlayer.locale);
  document.documentElement.dir = getHTMLTextDir(intlayer.locale);
});
</script>

<svelte:window onpopstate={syncLocaleFromPath} />

{#if route}
  <App />
{:else}
  <NotFound />
{/if}
