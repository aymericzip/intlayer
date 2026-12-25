<script lang="ts">
import ContentNode from './ContentNode.svelte';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import type showcaseContent from '../showcase.content';
import CodeViewer from './CodeViewer.svelte';
import { type SourceFile } from './CodeViewer.svelte';
import Icon from './Icon.svelte';
import SegmentedControl from './SegmentedControl.svelte';
import TabPanel from './TabPanel.svelte';
import type { Snippet } from 'svelte';
export type FeatureCardId = keyof (typeof showcaseContent)['content']['cards'];
type CardTab = 'demo' | 'code';
type FeatureCardProps = {
  id: FeatureCardId;
  /** Position of the section, shown as `01 / 15`. */
  index: number;
  /** Number of sections on the page. */
  total: number;
  /** Path of the documentation page on intlayer.org, such as `doc/concept/variants`. */
  docsPath: string;
  sources: readonly SourceFile[];
  children: Snippet;
};
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');
let props: FeatureCardProps = $props();

  const dictionary = useIntlayer('showcase');
const { cards, card } = $derived($dictionary);
  const { locale } = useLocale();
  let tab = $state<CardTab>('demo');
  const { title, description } = $derived(cards[props.id]);

  

</script>
<section id={props.id} aria-labelledby={`${props.id}-title`} class="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10">
      <header class="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div class="max-w-2xl min-w-0">
          <p class="font-mono text-xs text-neutral tabular-nums">
            {formatPosition(props.index)} / {formatPosition(props.total)}
          </p>
          <h2 id={`${props.id}-title`} class="mt-2 text-2xl font-medium">
            <ContentNode node={title} />
          </h2>
          <p class="mt-3 text-sm leading-6 text-neutral"><ContentNode node={description} /></p>
        </div>

        <div class="flex items-center gap-2">
          <SegmentedControl label={card.tabsLabel.value} value={tab} onChange={(value) => tab = value} options={[
              { value: 'demo', label: card.demo },
              { value: 'code', label: card.code },
            ]} />
          <a href={getLocalizedUrl(
              `https://intlayer.org/${props.docsPath}`,
              $locale
            )} target="_blank" rel="noopener" class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground">
            <ContentNode node={card.docs} />
            <Icon name="ArrowUpRightIcon" width={14} height={14} />
          </a>
        </div>
      </header>

      <div class="mt-8">
        <TabPanel isActive={tab === 'demo'}>{@render props.children()}</TabPanel>
        <TabPanel isActive={tab === 'code'}>
          <CodeViewer sources={props.sources} />
        </TabPanel>
      </div>
    </section>
