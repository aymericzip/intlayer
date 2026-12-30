<script lang="ts">
import ContentNode from '../ui/ContentNode.svelte';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import { useTracker } from 'svelte-intlayer/analytics';
import Icon from '../ui/Icon.svelte';
import FrameworkName from './FrameworkName.svelte';
import TitleSnippet from './TitleSnippet.svelte';

let props: { featureCount: number } = $props();

  const dictionary = useIntlayer('showcase');
const { hero, header } = $derived($dictionary);
  const { locale } = useLocale();
  const { track } = useTracker();

  

</script>
<section id="top" class="grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24">
      <div>
        <p class="font-mono text-xs text-neutral">
          <ContentNode node={hero.framework} /> · <ContentNode node={hero.featureCount({ count: props.featureCount })} />
        </p>
        <h1 class="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl">
          <ContentNode node={hero.title({ framework: FrameworkName })} />
        </h1>
        <p class="mt-5 max-w-xl text-lg leading-7 text-neutral">
          <ContentNode node={hero.description} />
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#locale" onclick={() => track('features_browse_click')} class="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]">
            <ContentNode node={hero.browse} />
            <Icon name="ArrowRightIcon" />
          </a>
          <a href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/vite-and-svelte',
              $locale
            )} target="_blank" rel="noopener" onclick={() => track('documentation_click')} class="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]">
            <ContentNode node={header.documentation} />
            <Icon name="ArrowUpRightIcon" />
          </a>
        </div>
      </div>

      <TitleSnippet />
    </section>
