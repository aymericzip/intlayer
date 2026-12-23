<script lang="ts">
import { useLocale } from 'svelte-intlayer';
import { getNotFoundHead } from '../../utils/getNotFoundHead';

// Rendered by `render()` on the pre-render: crawlers must not index the page
const { locale } = useLocale();
const head = $derived(getNotFoundHead($locale));
</script>

<svelte:head>
  <title>{head.title}</title>
  <meta name="description" content={head.description} />
  <meta name="robots" content="noindex" />
</svelte:head>
