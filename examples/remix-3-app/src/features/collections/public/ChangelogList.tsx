import { clientEntry, type Handle, on } from 'remix/component';
import { cn } from '../../../components/ui/public/cn';
import { getTabPanelId } from '../../../components/ui/public/TabControl';

/** An item of the list, its date already formatted by the server. */
export type ChangelogListEntry = {
  id: string;
  version: string;
  formattedDate: string;
  tags: readonly string[];
};

type ChangelogListProps = {
  entries: readonly ChangelogListEntry[];
  /** Prefix of the server-rendered detail panels, one per item. */
  panelIdPrefix: string;
};

/**
 * The list page of the collection. Each detail is already in the HTML: a
 * click shows its panel and hides the others.
 */
export const ChangelogList = clientEntry(
  import.meta.url,
  function ChangelogList(handle: Handle<ChangelogListProps>) {
    let selectedId = handle.props.entries[0]?.id;

    const select = (id: string) => {
      selectedId = id;

      for (const entry of handle.props.entries) {
        document
          .getElementById(getTabPanelId(handle.props.panelIdPrefix, entry.id))
          ?.toggleAttribute('hidden', entry.id !== id);
      }
      void handle.update();
    };

    return () => (
      <ol class="relative space-y-1 border-s border-border ps-4">
        {handle.props.entries.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              aria-pressed={entry.id === selectedId}
              mix={on('click', () => select(entry.id))}
              class={cn(
                'w-full cursor-pointer rounded-lg px-3 py-2 text-start transition-colors',
                entry.id === selectedId
                  ? 'bg-card-hover'
                  : 'hover:bg-card-hover/60'
              )}
            >
              <span
                aria-hidden="true"
                class={cn(
                  'absolute -inset-s-1.25 mt-1.5 size-2.5 rounded-full border-2 border-card',
                  entry.id === selectedId ? 'bg-accent' : 'bg-border'
                )}
              />
              <span class="font-mono text-sm font-medium">
                v{entry.version}
              </span>{' '}
              <span class="text-xs text-neutral">{entry.formattedDate}</span>
              <span class="mt-1 flex gap-1">
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    class="rounded-md border border-border px-1.5 text-xs text-neutral"
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ol>
    );
  }
);
