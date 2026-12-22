<script lang="ts">
import {useLocale} from 'svelte-intlayer';
import {getShowcaseHead} from '../../utils/getShowcaseHead';

// Rendered by `render()` on the pre-render, then kept in sync with the locale
const {locale}=useLocale();
const head=$derived(getShowcaseHead($locale));
</script>

<svelte:head>
  <title>{head.title}</title>
  <meta name="description" content={head.description} />
  <link rel="canonical" href={head.canonicalUrl} />
  {#each head.alternates as {hreflang,href} (hreflang)}
    <link rel="alternate" {hreflang} {href} />
  {/each}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Intlayer" />
  <meta property="og:title" content={head.title} />
  <meta property="og:description" content={head.description} />
  <meta property="og:url" content={head.canonicalUrl} />
  <meta property="og:locale" content={head.openGraphLocale} />
  {#each head.openGraphAlternateLocales as alternateLocale (alternateLocale)}
    <meta property="og:locale:alternate" content={alternateLocale} />
  {/each}
  <meta name="twitter:card" content="summary" />
</svelte:head>
