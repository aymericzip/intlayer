import { useIntlayer } from 'solid-intlayer';
import { useTracker } from 'solid-intlayer/analytics';
import { type Component, createSignal, createEffect } from 'solid-js';
import { cn } from '../ui/cn';
import type { FeatureCardId } from '../ui/FeatureCard';
import { trackSectionViews } from './trackSectionViews';

/**
 * Sticky list of the cards. The card in view is highlighted, tracked with an
 * `IntersectionObserver`.
 */
export const TableOfContents: Component<{
  cardIds: readonly FeatureCardId[];
}> = (props) => {
  const content = useIntlayer('showcase');
  const { track } = useTracker();
  const [activeId, setActiveId] = createSignal<FeatureCardId | undefined>(
    props.cardIds[0]
  );

  createEffect(
    () => undefined,
    () => {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntry = entries.find((entry) => entry.isIntersecting);

          if (visibleEntry) {
            setActiveId(visibleEntry.target.id as FeatureCardId);
          }
        },
        // A card is active while it crosses the upper third of the viewport
        { rootMargin: '-20% 0px -70% 0px' }
      );

      for (const cardId of props.cardIds) {
        const element = document.getElementById(cardId);
        if (element) observer.observe(element);
      }

      return () => observer.disconnect();
    }
  );

  createEffect(
    () => undefined,
    () => trackSectionViews(props.cardIds, track)
  );

  return (
    <nav aria-label={content.tableOfContents.value}>
      <div class="mb-2 px-3 text-xs text-neutral">
        {content.tableOfContents}
      </div>
      <ol class="flex flex-col gap-0.5">
        {props.cardIds.map((cardId, index) => (
          <li>
            <a
              href={`#${cardId}`}
              aria-current={cardId === activeId() ? 'true' : undefined}
              class={cn(
                'group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                cardId === activeId()
                  ? 'bg-card-hover text-foreground'
                  : 'text-neutral hover:text-foreground'
              )}
            >
              <span
                class={cn(
                  'w-5 font-mono text-xs tabular-nums',
                  cardId === activeId() ? 'text-accent' : 'text-neutral/70'
                )}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              {content.cards[cardId].title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};
