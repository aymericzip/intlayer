<script lang="ts">
import ContentNode from '../../lib/components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import { MarkdownProvider } from 'svelte-intlayer/markdown';
import Header from '#lib/components/layout/Header.svelte';
import Hero from '#lib/components/layout/Hero.svelte';
import ShowcaseHead from '#lib/components/layout/ShowcaseHead.svelte';
import TableOfContents from '#lib/components/layout/TableOfContents.svelte';
import { renderMarkdown, rootComponents } from '#lib/components/markdown/renderMarkdown.ts';
import FeatureCard from '#lib/components/ui/FeatureCard.svelte';
import { featureCards } from '#lib/features/featureCards.ts';

const cardIds = featureCards.map(({ id }) => id);
const showcase = useIntlayer('showcase');
</script>

<ShowcaseHead />

<MarkdownProvider components={rootComponents} {renderMarkdown}>
  <div class="min-h-screen">
    <Header />
    <div class="mx-auto max-w-7xl border-border xl:border-x">
      <Hero featureCount={featureCards.length} />
      <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside class="hidden border-e border-border lg:block">
          <div class="sticky top-14 p-4"><TableOfContents {cardIds} /></div>
        </aside>
        <main class="min-w-0">
          {#each featureCards as { Demo, ...featureCard }, index (featureCard.id)}
            <FeatureCard
              index={index + 1}
              total={featureCards.length}
              {...featureCard}><Demo /></FeatureCard
            >
          {/each}
        </main>
      </div>
      <footer class="px-6 py-8 font-mono text-xs text-neutral sm:px-10">
        <ContentNode node={$showcase.footer} />
      </footer>
    </div>
  </div>
</MarkdownProvider>
