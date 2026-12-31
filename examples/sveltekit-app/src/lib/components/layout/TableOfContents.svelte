<script lang="ts">
import ContentNode from '../ui/ContentNode.svelte';
import {untrack} from "svelte";
import { useIntlayer } from 'svelte-intlayer';
import { useTracker } from 'svelte-intlayer/analytics';
import { cn } from '../ui/cn';
import { type FeatureCardId } from '../ui/FeatureCard.svelte';
import { trackSectionViews } from './trackSectionViews';
let props: {
  cardIds: readonly FeatureCardId[];
} = $props();

  const dictionary = useIntlayer('showcase');
  const { track } = useTracker();
const { cards, tableOfContents } = $derived($dictionary);
  let activeId = $state<FeatureCardId | undefined>(
    untrack(()=>props.cardIds[0])
  );

   $effect(
    () => {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntry = entries.find((entry) => entry.isIntersecting);

          if (visibleEntry) {
            (activeId = visibleEntry.target.id as FeatureCardId);
          }
        },
        // A card is active while it crosses the upper third of the viewport
        { rootMargin: '-20% 0px -70% 0px' }
      );

      for (const cardId of props.cardIds) {
        const element = document.getElementById(cardId);
        if (element) if(element) observer.observe(element);
      }

      return () => observer.disconnect();
    }
  );

  $effect(() => trackSectionViews(props.cardIds, track));

  

</script>
<nav aria-label={tableOfContents.value}>
      <div class="mb-2 px-3 text-xs text-neutral"><ContentNode node={tableOfContents} /></div>
      <ol class="flex flex-col gap-0.5">
        {#each props.cardIds as cardId, index}<li>
            <a href={`#${cardId}`} aria-current={cardId === activeId ? 'true' : undefined} class={cn(
                'group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                cardId === activeId
                  ? 'bg-card-hover text-foreground'
                  : 'text-neutral hover:text-foreground'
              )}>
              <span class={cn(
                  'w-5 font-mono text-xs tabular-nums',
                  cardId === activeId ? 'text-accent' : 'text-neutral/70'
                )}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <ContentNode node={cards[cardId].title} />
            </a>
          </li>{/each}
      </ol>
    </nav>
