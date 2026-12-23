<script lang="ts">
import { getHTMLTextDir, getLocaleLang } from 'intlayer';
import { untrack } from 'svelte';
import { setupIntlayer } from 'svelte-intlayer';
import '../app.css';
import type { LayoutProps } from './$types';

let { data, children }: LayoutProps = $props();

// One Intlayer context per render: concurrent server renders keep their locale
const intlayer = setupIntlayer(untrack(() => data.locale));

// A client navigation from `/` to `/fr` keeps this layout mounted
$effect.pre(() => {
  intlayer.setLocale(data.locale);
});

// `hooks.server.ts` writes them in the HTML; the client keeps them in sync
$effect(() => {
  document.documentElement.lang = getLocaleLang(data.locale);
  document.documentElement.dir = getHTMLTextDir(data.locale);
});
</script>

{@render children()}
