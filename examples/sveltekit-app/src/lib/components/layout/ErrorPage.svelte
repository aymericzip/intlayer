<script lang="ts">
import ContentNode from '../ui/ContentNode.svelte';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'svelte-intlayer';
import ErrorHead from './ErrorHead.svelte';
import Header from './Header.svelte';

let { status }: { status: number } = $props();

// In the locale of the URL prefix: `/fr/nope` answers in French
const notFound = useIntlayer('not-found');
const { locale } = useLocale();
const isNotFound = $derived(status === 404);
</script>

<ErrorHead {status} />

<div class="flex min-h-screen flex-col">
  <Header />
  <main class="grid flex-1 place-items-center px-6 py-16 text-center">
    <div>
      <p class="font-mono text-xs text-neutral">{status}</p>
      <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">
        <ContentNode node={isNotFound ? $notFound.title : $notFound.errorTitle} />
      </h1>
      <p class="mt-5 text-neutral">
        <ContentNode node={isNotFound ? $notFound.description : $notFound.errorDescription} />
      </p>
      <a
        href={getLocalizedUrl('/', $locale)}
        class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
      >
        <ContentNode node={$notFound.backHome} />
      </a>
    </div>
  </main>
</div>
