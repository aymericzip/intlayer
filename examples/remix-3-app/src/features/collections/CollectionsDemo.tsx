import { useIntlayer } from 'remix-intlayer';
import { useDate } from 'remix-intlayer/format';
import { type Handle, unsafeHTML } from 'remix/component';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { TabPanel } from '../../components/ui/TabPanel';
import { ChangelogList } from './public/ChangelogList';

const PANEL_ID_PREFIX = 'changelog-item';

/** Detail page: one item of the collection, by its id. */
const ChangelogEntry = (handle: Handle<{ itemId: string }>) => () => {
  const { itemId } = handle.props;
  const entry = useIntlayer('changelog', { item: itemId });

  if (!entry) return null;

  return (
    <article>
      <CodeBlock
        code={`useIntlayer('changelog', { item: '${itemId}' })`}
        class="mb-3 wrap-break-word whitespace-pre-wrap"
      />
      <h3 class="text-lg font-medium">{entry.title}</h3>
      <p class="mt-1 text-sm text-neutral">{entry.summary}</p>
      <div
        class="prose-content mt-3 border-t border-border pt-3"
        innerHTML={unsafeHTML(entry.body.toHTML())}
      />
    </article>
  );
};

/** Metadata list, one item, and the whole collection. */
export const CollectionsDemo = (_handle: Handle) => () => {
  const content = useIntlayer('collections-card');
  const formatDate = useDate();
  // List page: the metadata of each item, without its content
  const entries = [...useIntlayer('changelog', { metadataOnly: true })].sort(
    (entryA, entryB) => entryB.date.localeCompare(entryA.date)
  );
  // The whole collection: an array of items
  const allEntries = useIntlayer('changelog');

  return (
    <div class="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div class="flex flex-col gap-4">
        <Panel title={content.metadataTitle}>
          <p class="mb-2 text-sm text-neutral">{content.metadataDescription}</p>
          <CodeBlock
            code={"useIntlayer('changelog', { metadataOnly: true })"}
            class="mb-3 wrap-break-word whitespace-pre-wrap"
          />
          <ChangelogList
            panelIdPrefix={PANEL_ID_PREFIX}
            entries={entries.map((entry) => ({
              id: entry.id,
              version: entry.version,
              // Formatted in UTC: the day must not depend on the server zone
              formattedDate: formatDate(entry.date, {
                dateStyle: 'medium',
                timeZone: 'UTC',
              }),
              tags: entry.tags,
            }))}
          />
        </Panel>

        <Panel title={content.allTitle}>
          <p class="mb-2 text-sm text-neutral">
            {content.allDescription({ count: allEntries.length })}
          </p>
          <ul class="list-disc space-y-1 ps-5 text-sm">
            {allEntries.map((entry) => (
              <li key={entry.title}>{entry.title}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title={content.itemTitle}>
        {/* Every item is rendered; the list shows the selected one */}
        {entries.map((entry, index) => (
          <TabPanel
            key={entry.id}
            panelIdPrefix={PANEL_ID_PREFIX}
            value={entry.id}
            isActive={index === 0}
          >
            <ChangelogEntry itemId={entry.id} />
          </TabPanel>
        ))}
      </Panel>
    </div>
  );
};
