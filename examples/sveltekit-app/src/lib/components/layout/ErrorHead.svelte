<script lang="ts">
import { useLocale } from 'svelte-intlayer';
import { getErrorHead } from '../../utils/getErrorHead';

let { status }: { status: number } = $props();

// Server-rendered with the status: crawlers must not index the page
const { locale } = useLocale();
const head = $derived(getErrorHead($locale, status));
</script>

<svelte:head>
  <title>{head.title}</title>
  <meta name="description" content={head.description} />
  <meta name="robots" content="noindex" />
</svelte:head>
