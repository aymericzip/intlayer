import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';

/** Detail page: one item of the collection, by its id. */
const ChangelogEntry: FC<{ itemId: string }> = ({ itemId }) => {
  const entry = useIntlayer('changelog', { item: itemId });

  if (!entry) return null;

  return (
    <article>
      <CodeBlock
        code={`useIntlayer('changelog', { item: '${itemId}' })`}
        className="mb-3 wrap-break-word whitespace-pre-wrap"
      />
      <h3 className="text-lg font-medium">{entry.title}</h3>
      <p className="mt-1 text-sm text-neutral">{entry.summary}</p>
      <div className="prose-content mt-3 border-t border-border pt-3">
        {entry.body}
      </div>
    </article>
  );
};

/** Metadata list, one item, and the whole collection. */
const CollectionsDemoContent: FC = () => {
  const content = useIntlayer('collections-card');
  const formatDate = useDate();
  // List page: the metadata of each item, without its content
  const entries = [...useIntlayer('changelog', { metadataOnly: true })].sort(
    (entryA, entryB) => entryB.date.localeCompare(entryA.date)
  );
  // The whole collection: an array of items
  const allEntries = useIntlayer('changelog');
  const [selectedId, setSelectedId] = useState(entries[0]?.id ?? 'v3-0');

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col gap-4">
        <Panel title={content.metadataTitle}>
          <p className="mb-2 text-sm text-neutral">
            {content.metadataDescription}
          </p>
          <CodeBlock
            code={"useIntlayer('changelog', { metadataOnly: true })"}
            className="mb-3 wrap-break-word whitespace-pre-wrap"
          />
          <ol className="relative space-y-1 border-s border-border ps-4">
            {entries.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={cn(
                    'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
                    entry.id === selectedId
                      ? 'bg-card-hover'
                      : 'hover:bg-card-hover/60'
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card',
                      entry.id === selectedId ? 'bg-accent' : 'bg-border'
                    )}
                  />
                  <span className="font-mono text-sm font-medium">
                    v{entry.version}
                  </span>{' '}
                  <span className="text-xs text-neutral">
                    {formatDate(entry.date, {
                      dateStyle: 'medium',
                      timeZone: 'UTC',
                    })}
                  </span>
                  <span className="mt-1 flex gap-1">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-border px-1.5 text-xs text-neutral"
                      >
                        {tag}
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title={content.allTitle}>
          <p className="mb-2 text-sm text-neutral">
            {content.allDescription({ count: allEntries.length })}
          </p>
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {allEntries.map((entry) => (
              <li key={entry.title.value}>{entry.title}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title={content.itemTitle}>
        <ChangelogEntry itemId={selectedId} />
      </Panel>
    </div>
  );
};

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const CollectionsDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <CollectionsDemoContent />
  </IntlayerIsland>
);
