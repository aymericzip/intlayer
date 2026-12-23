import { getLocalizedUrl } from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle, RemixNode } from 'remix/component';
import type { SourceFile } from '../../utils/readSource';
import type showcaseContent from '../showcase.content';
import { CodeViewer } from './CodeViewer';
import { ArrowUpRightIcon } from './public/icons';
import { TabControl } from './public/TabControl';
import { TabPanel } from './TabPanel';

/** Key of a card in the `showcase` dictionary. */
export type FeatureCardId = keyof (typeof showcaseContent)['content']['cards'];

type FeatureCardProps = {
  id: FeatureCardId;
  /** Position of the section, shown as `01 / 15`. */
  index: number;
  /** Number of sections on the page. */
  total: number;
  /** Path of the documentation page on intlayer.org, such as `doc/concept/variants`. */
  docsPath: string;
  sources: readonly SourceFile[];
  children?: RemixNode;
};

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');

/**
 * One feature, as a numbered section of the page: title, description, a link
 * to its docs, and a Demo / Code switch. Both tabs are in the HTML.
 */
export const FeatureCard = (handle: Handle<FeatureCardProps>) => () => {
  const { id, index, total, docsPath, sources, children } = handle.props;
  const { cards, card } = useIntlayer('showcase');
  const { locale } = useLocale();
  const { title, description } = cards[id];
  const panelIdPrefix = `${id}-tab`;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      class="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10"
    >
      <header class="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div class="max-w-2xl min-w-0">
          <p class="font-mono text-xs text-neutral tabular-nums">
            {formatPosition(index)} / {formatPosition(total)}
          </p>
          <h2 id={`${id}-title`} class="mt-2 text-2xl font-medium">
            {title}
          </h2>
          <p class="mt-3 text-sm leading-6 text-neutral">{description}</p>
        </div>

        <div class="flex items-center gap-2">
          <TabControl
            label={card.tabsLabel}
            panelIdPrefix={panelIdPrefix}
            defaultValue="demo"
            options={[
              { value: 'demo', label: card.demo },
              { value: 'code', label: card.code },
            ]}
          />
          <a
            href={getLocalizedUrl(`https://intlayer.org/${docsPath}`, locale)}
            target="_blank"
            rel="noopener"
            class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
          >
            {card.docs}
            <ArrowUpRightIcon size={14} />
          </a>
        </div>
      </header>

      <div class="mt-8">
        <TabPanel panelIdPrefix={panelIdPrefix} value="demo" isActive>
          {children}
        </TabPanel>
        <TabPanel panelIdPrefix={panelIdPrefix} value="code" isActive={false}>
          <CodeViewer
            id={id}
            sources={sources}
            copyLabel="Copy"
            filesLabel={title}
          />
        </TabPanel>
      </div>
    </section>
  );
};
