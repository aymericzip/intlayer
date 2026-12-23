import { useIntlayer } from 'solid-intlayer';
import { useDate } from 'solid-intlayer/format';
import { type Component, createMemo, createSignal, untrack } from 'solid-js';
import { cn } from '../../components/ui/cn';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';

/** Detail page: one item of the collection, by its id. */
const ChangelogEntry: Component<{ itemId: string }> = (props) => {
  const entry = useIntlayer('changelog', () => ({ item: props.itemId }));

  if (!entry) return null;

  return (
    <article>
      <CodeBlock
        code={`useIntlayer('changelog', () => ({ item: '${props.itemId}' }))`}
        class="mb-3 wrap-break-word whitespace-pre-wrap"
      />
      <h3 class="text-lg font-medium">{entry.title}</h3>
      <p class="mt-1 text-sm text-neutral">{entry.summary}</p>
      <div class="prose-content mt-3 border-t border-border pt-3">
        {entry.body}
      </div>
    </article>
  );
};

/** Metadata list, one item, and the whole collection. */
export const CollectionsDemo: Component = () => {
  const content = useIntlayer('collections-card');
  const formatDate = useDate();
  // List page: the metadata of each item, without its content
  const metadataEntries = useIntlayer('changelog', { metadataOnly: true });
  // Sorted in a memo, so the list follows the locale
  const entries = createMemo(() =>
    [...metadataEntries].sort((entryA, entryB) =>
      entryB.date.localeCompare(entryA.date)
    )
  );
  // The whole collection: an array of items
  const allEntries = useIntlayer('changelog');
  // The initial selection only: read once, on purpose
  const [selectedId, setSelectedId] = createSignal(
    untrack(() => entries()[0]?.id) ?? 'v3-0'
  );

  return (
    <div class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div class="flex flex-col gap-4">
        <Panel title={content.metadataTitle}>
          <p class="mb-2 text-sm text-neutral">{content.metadataDescription}</p>
          <CodeBlock
            code={"useIntlayer('changelog', { metadataOnly: true })"}
            class="mb-3 wrap-break-word whitespace-pre-wrap"
          />
          <ol class="relative space-y-1 border-s border-border ps-4">
            {entries().map((entry) => (
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  class={cn(
                    'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
                    entry.id === selectedId()
                      ? 'bg-card-hover'
                      : 'hover:bg-card-hover/60'
                  )}
                >
                  <span
                    aria-hidden="true"
                    class={cn(
                      'absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card',
                      entry.id === selectedId() ? 'bg-accent' : 'bg-border'
                    )}
                  />
                  <span class="font-mono text-sm font-medium">
                    v{entry.version}
                  </span>{' '}
                  <span class="text-xs text-neutral">
                    {formatDate(entry.date, {
                      dateStyle: 'medium',
                      timeZone: 'UTC',
                    })}
                  </span>
                  <span class="mt-1 flex gap-1">
                    {entry.tags.map((tag) => (
                      <span class="rounded-md border border-border px-1.5 text-xs text-neutral">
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
          <p class="mb-2 text-sm text-neutral">
            {content.allDescription({ count: allEntries.length })}
          </p>
          <ul class="list-disc space-y-1 ps-5 text-sm">
            {allEntries.map((entry) => (
              <li>{entry.title}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title={content.itemTitle}>
        <ChangelogEntry itemId={selectedId()} />
      </Panel>
    </div>
  );
};
