<script setup lang="ts">
/**
 * Sticky list of the cards. The card in view is highlighted, tracked with an
 * `IntersectionObserver`.
 */
import { onMounted, onUnmounted, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { useTracker } from 'vue-intlayer/analytics';
import type { FeatureCardId } from '../../features/featureCardId';
import { trackSectionViews } from './trackSectionViews';

const props = defineProps<{ cardIds: readonly FeatureCardId[] }>();

const content = useIntlayer('showcase');
const { track } = useTracker();
const activeId = ref<FeatureCardId | undefined>(props.cardIds[0]);

let observer: IntersectionObserver | undefined;
let stopTrackingSections: (() => void) | undefined;

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries.find((entry) => entry.isIntersecting);

      if (visibleEntry) {
        activeId.value = visibleEntry.target.id as FeatureCardId;
      }
    },
    // A card is active while it crosses the upper third of the viewport
    { rootMargin: '-20% 0px -70% 0px' }
  );

  for (const cardId of props.cardIds) {
    const element = document.getElementById(cardId);
    if (element) observer.observe(element);
  }

  stopTrackingSections = trackSectionViews(props.cardIds, track);
});

onUnmounted(() => {
  observer?.disconnect();
  stopTrackingSections?.();
});

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');
</script>

<template>
  <nav :aria-label="content.tableOfContents.value">
    <div class="mb-2 px-3 text-xs text-neutral">
      <content.tableOfContents />
    </div>
    <ol class="flex flex-col gap-0.5">
      <li v-for="(cardId, index) in cardIds" :key="cardId">
        <a
          :href="`#${cardId}`"
          :aria-current="cardId === activeId ? 'true' : undefined"
          :class="[
            'group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
            cardId === activeId
              ? 'bg-card-hover text-foreground'
              : 'text-neutral hover:text-foreground',
          ]"
        >
          <span
            :class="[
              'w-5 font-mono text-xs tabular-nums',
              cardId === activeId ? 'text-accent' : 'text-neutral/70',
            ]"
          >
            {{ formatPosition(index + 1) }}
          </span>
          <component :is="content.cards[cardId].title" />
        </a>
      </li>
    </ol>
  </nav>
</template>
