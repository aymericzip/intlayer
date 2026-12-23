import type { JSX } from '@solidjs/web';
import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'solid-intlayer';
import { type Component, createSignal } from 'solid-js';
import type showcaseContent from '../showcase.content';
import { CodeViewer, type SourceFile } from './CodeViewer';
import { ArrowUpRightIcon } from './icons';
import { SegmentedControl } from './SegmentedControl';
import { TabPanel } from './TabPanel';

/** Key of a card in the `showcase` dictionary. */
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
  children: JSX.Element;
};

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');

/**
 * One feature, as a numbered section of the page: title, description, a link
 * to its docs, and a Demo / Code switch.
 */
export const FeatureCard: Component<FeatureCardProps> = (props) => {
  // Read fields where they render: destructured in the body, they would not
  // follow a locale change
  const content = useIntlayer('showcase');
  const { locale } = useLocale();
  const [tab, setTab] = createSignal<CardTab>('demo');

  return (
    <section
      id={props.id}
      aria-labelledby={`${props.id}-title`}
      class="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10"
    >
      <header class="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div class="max-w-2xl min-w-0">
          <p class="font-mono text-xs text-neutral tabular-nums">
            {formatPosition(props.index)} / {formatPosition(props.total)}
          </p>
          <h2 id={`${props.id}-title`} class="mt-2 text-2xl font-medium">
            {content.cards[props.id].title}
          </h2>
          <p class="mt-3 text-sm leading-6 text-neutral">
            {content.cards[props.id].description}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <SegmentedControl
            label={content.card.tabsLabel.value}
            value={tab()}
            onChange={setTab}
            options={[
              { value: 'demo', label: content.card.demo },
              { value: 'code', label: content.card.code },
            ]}
          />
          <a
            href={getLocalizedUrl(
              `https://intlayer.org/${props.docsPath}`,
              locale()
            )}
            target="_blank"
            rel="noopener"
            class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
          >
            {content.card.docs}
            <ArrowUpRightIcon width={14} height={14} />
          </a>
        </div>
      </header>

      <div class="mt-8">
        <TabPanel isActive={tab() === 'demo'}>{props.children}</TabPanel>
        <TabPanel isActive={tab() === 'code'}>
          <CodeViewer sources={props.sources} />
        </TabPanel>
      </div>
    </section>
  );
};
