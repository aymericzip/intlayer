import { getLocalizedUrl } from 'intlayer';
import type { ComponentChildren, FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { useState } from 'preact/hooks';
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
  children: ComponentChildren;
};

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');

/**
 * One feature, as a numbered section of the page: title, description, a link
 * to its docs, and a Demo / Code switch.
 */
export const FeatureCard: FunctionComponent<FeatureCardProps> = ({
  id,
  index,
  total,
  docsPath,
  sources,
  children,
}) => {
  const { cards, card } = useIntlayer('showcase');
  const { locale } = useLocale();
  const [tab, setTab] = useState<CardTab>('demo');
  const { title, description } = cards[id];

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10"
    >
      <header className="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="max-w-2xl min-w-0">
          <p className="font-mono text-xs text-neutral tabular-nums">
            {formatPosition(index)} / {formatPosition(total)}
          </p>
          <h2 id={`${id}-title`} className="mt-2 text-2xl font-medium">
            {title}
          </h2>
          <p className="mt-3 text-sm leading-6 text-neutral">{description}</p>
        </div>

        <div className="flex items-center gap-2">
          <SegmentedControl
            label={card.tabsLabel.value}
            value={tab}
            onChange={setTab}
            options={[
              { value: 'demo', label: card.demo },
              { value: 'code', label: card.code },
            ]}
          />
          <a
            href={getLocalizedUrl(`https://intlayer.org/${docsPath}`, locale)}
            target="_blank"
            rel="noopener"
            className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
          >
            {card.docs}
            <ArrowUpRightIcon width={14} height={14} />
          </a>
        </div>
      </header>

      <div className="mt-8">
        <TabPanel isActive={tab === 'demo'}>{children}</TabPanel>
        <TabPanel isActive={tab === 'code'}>
          <CodeViewer sources={sources} />
        </TabPanel>
      </div>
    </section>
  );
};
