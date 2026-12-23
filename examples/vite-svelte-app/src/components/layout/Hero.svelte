<script lang="ts">
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import Icon from '../ui/Icon.svelte';
import TitleSnippet from './TitleSnippet.svelte';

/** Value of `{{framework}}` in the title: the name, in the accent color. */
const FRAMEWORK_NAME =
  '<span class="text-accent">Svelte</span>';
let props: { featureCount: number } = $props();

  const dictionary = useIntlayer('showcase');
const { hero, header } = $derived($dictionary);
  const { locale } = useLocale();

  

</script>
<section id="top" class="grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24">
      <div>
        <p class="font-mono text-xs text-neutral">
          {hero.framework} · {hero.featureCount({ count: props.featureCount })}
        </p>
        <h1 class="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl">
          {@html hero.title({ framework: FRAMEWORK_NAME })}
        </h1>
        <p class="mt-5 max-w-xl text-lg leading-7 text-neutral">
          {hero.description}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="#locale" class="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]">
            {hero.browse}
            <Icon name="ArrowRightIcon" />
          </a>
          <a href={getLocalizedUrl(
              'https://intlayer.org/doc/environment/vite-and-svelte',
              $locale
            )} target="_blank" rel="noopener" class="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]">
            {header.documentation}
            <Icon name="ArrowUpRightIcon" />
          </a>
        </div>
      </div>

      <TitleSnippet />
    </section>
