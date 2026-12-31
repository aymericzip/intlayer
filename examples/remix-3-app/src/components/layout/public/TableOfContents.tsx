import { useTracker } from 'remix-intlayer/analytics';
import { clientEntry, type Handle } from 'remix/component';
import { cn } from '../../ui/public/cn';
import { trackSectionViews } from './trackSectionViews';

/** One card of the page. */
export type TableOfContentsItem = { id: string; title: string };

type TableOfContentsProps = {
  label: string;
  items: readonly TableOfContentsItem[];
};

/**
 * Sticky list of the cards. The card in view is highlighted, tracked with an
 * `IntersectionObserver` once the entry is hydrated.
 */
export const TableOfContents = clientEntry(
  import.meta.url,
  function TableOfContents(handle: Handle<TableOfContentsProps>) {
    const { track } = useTracker();
    let activeId = handle.props.items[0]?.id;

    handle.queueTask(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntry = entries.find((entry) => entry.isIntersecting);

          if (!visibleEntry) return;

          activeId = visibleEntry.target.id;
          void handle.update();
        },
        // A card is active while it crosses the upper third of the viewport
        { rootMargin: '-20% 0px -70% 0px' }
      );

      for (const { id } of handle.props.items) {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      }

      const stopTrackingSections = trackSectionViews(
        handle.props.items.map(({ id }) => id),
        track
      );

      handle.signal.addEventListener('abort', () => {
        observer.disconnect();
        stopTrackingSections();
      });
    });

    return () => (
      <nav aria-label={handle.props.label}>
        <div class="mb-2 px-3 text-xs text-neutral">{handle.props.label}</div>
        <ol class="flex flex-col gap-0.5">
          {handle.props.items.map(({ id, title }, index) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={id === activeId ? 'true' : undefined}
                class={cn(
                  'group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                  id === activeId
                    ? 'bg-card-hover text-foreground'
                    : 'text-neutral hover:text-foreground'
                )}
              >
                <span
                  class={cn(
                    'w-5 font-mono text-xs tabular-nums',
                    id === activeId ? 'text-accent' : 'text-neutral/70'
                  )}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                {title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }
);
