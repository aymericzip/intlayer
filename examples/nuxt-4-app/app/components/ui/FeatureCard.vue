<script setup lang="ts">
/**
 * One feature, as a numbered section of the page: title, description, a link
 * to its docs, and a Demo / Code switch. The demo is the default slot.
 */
import { getLocalizedUrl } from 'intlayer';
import { computed, ref } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import type { FeatureCardId } from '../../features/featureCardId';
import CodeViewer from './CodeViewer.vue';
import Icon from './Icon.vue';
import SegmentedControl from './SegmentedControl.vue';
import type { SourceFile } from './sourceFile';
import TabPanel from './TabPanel.vue';

type CardTab = 'demo' | 'code';

const props = defineProps<{
  /** Key of the card, also the id of its section (`#locale`). */
  cardId: FeatureCardId;
  /** Position of the section, shown as `01 / 15`. */
  index: number;
  /** Number of sections on the page. */
  total: number;
  /** Path of the documentation page on intlayer.org, such as `doc/concept/variants`. */
  docsPath: string;
  sources: readonly SourceFile[];
}>();

const content = useIntlayer('showcase');
const { locale } = useLocale();
const tab = ref<CardTab>('demo');

const docsUrl = computed(() =>
  getLocalizedUrl(`https://intlayer.org/${props.docsPath}`, locale.value)
);

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');
</script>

<template>
  <section
    :id="cardId"
    :aria-labelledby="`${cardId}-title`"
    class="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10"
  >
    <header
      class="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <div class="max-w-2xl min-w-0">
        <p class="font-mono text-xs text-neutral tabular-nums">
          {{ formatPosition(index) }} / {{ formatPosition(total) }}
        </p>
        <h2 :id="`${cardId}-title`" class="mt-2 text-2xl font-medium">
          <component :is="content.cards[cardId].title" />
        </h2>
        <p class="mt-3 text-sm leading-6 text-neutral">
          <component :is="content.cards[cardId].description" />
        </p>
      </div>

      <div class="flex items-center gap-2">
        <SegmentedControl
          v-model="tab"
          :label="content.card.tabsLabel.value"
          :options="[
            { value: 'demo', label: content.card.demo },
            { value: 'code', label: content.card.code },
          ]"
        />
        <a
          :href="docsUrl"
          target="_blank"
          rel="noopener"
          class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
        >
          <content.card.docs />
          <Icon name="ArrowUpRightIcon" width="14" height="14" />
        </a>
      </div>
    </header>

    <div class="mt-8">
      <TabPanel :is-active="tab === 'demo'">
        <slot />
      </TabPanel>
      <TabPanel :is-active="tab === 'code'">
        <CodeViewer :sources="sources" />
      </TabPanel>
    </div>
  </section>
</template>
