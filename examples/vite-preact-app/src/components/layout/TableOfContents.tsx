import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useTracker } from 'preact-intlayer/analytics';
import { useEffect, useState } from 'preact/hooks';
import { cn } from '../ui/cn';
import type { FeatureCardId } from '../ui/FeatureCard';
import { trackSectionViews } from './trackSectionViews';

/**
 * Sticky list of the cards. The card in view is highlighted, tracked with an
 * `IntersectionObserver`.
 */
export const TableOfContents: FunctionComponent<{
  cardIds: readonly FeatureCardId[];
}> = ({ cardIds }) => {
  const { cards, tableOfContents } = useIntlayer('showcase');
  const { track } = useTracker();
  const [activeId, setActiveId] = useState<FeatureCardId | undefined>(
    cardIds[0]
  );

  useEffect(() => {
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

    for (const cardId of cardIds) {
      const element = document.getElementById(cardId);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, [cardIds]);

  useEffect(() => trackSectionViews(cardIds, track), [cardIds, track]);

  return (
    <nav aria-label={tableOfContents.value}>
      <div className="mb-2 px-3 text-xs text-neutral">{tableOfContents}</div>
      <ol className="flex flex-col gap-0.5">
        {cardIds.map((cardId, index) => (
          <li key={cardId}>
            <a
              href={`#${cardId}`}
              aria-current={cardId === activeId ? 'true' : undefined}
              className={cn(
                'group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                cardId === activeId
                  ? 'bg-card-hover text-foreground'
                  : 'text-neutral hover:text-foreground'
              )}
            >
              <span
                className={cn(
                  'w-5 font-mono text-xs tabular-nums',
                  cardId === activeId ? 'text-accent' : 'text-neutral/70'
                )}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              {cards[cardId].title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};
