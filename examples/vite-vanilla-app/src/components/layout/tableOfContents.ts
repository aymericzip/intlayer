import { useIntlayer } from 'vanilla-intlayer';
import { useTracker } from 'vanilla-intlayer/analytics';
import type { FeatureCardId } from '../ui/featureCard';
import { html, type SafeHtml } from '../ui/html';
import { trackSectionViews } from './trackSectionViews';

/** Card under the upper third of the viewport, kept across renders. */
let activeCardId: FeatureCardId | undefined;

/** Highlights the link of a card, through `aria-current`. */
const setActiveCard = (cardId: FeatureCardId): void => {
  activeCardId = cardId;

  for (const link of document.querySelectorAll('[data-toc-link]')) {
    if (link.getAttribute('href') === `#${cardId}`) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
};

let cardObserver: IntersectionObserver | undefined;
let stopTrackingSections: (() => void) | undefined;

/**
 * Follows the card in view with an `IntersectionObserver`, and tracks the
 * cards viewed. Call after each render of the page: the cards are new elements.
 */
export const followActiveCard = (cardIds: readonly FeatureCardId[]): void => {
  cardObserver?.disconnect();
  cardObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries.find((entry) => entry.isIntersecting);

      if (visibleEntry) setActiveCard(visibleEntry.target.id as FeatureCardId);
    },
    // A card is active while it crosses the upper third of the viewport
    { rootMargin: '-20% 0px -70% 0px' }
  );

  for (const cardId of cardIds) {
    const card = document.getElementById(cardId);

    if (card) cardObserver.observe(card);
  }

  stopTrackingSections?.();
  stopTrackingSections = trackSectionViews(cardIds, useTracker().track);
};

/** Sticky list of the cards; the card in view is highlighted. */
export const tableOfContents = (
  cardIds: readonly FeatureCardId[]
): SafeHtml => {
  const { cards, tableOfContents: title } = useIntlayer('showcase');
  const currentCardId = activeCardId ?? cardIds[0];

  return html`<nav aria-label="${title}">
    <div class="mb-2 px-3 text-xs text-neutral">${title}</div>
    <ol class="flex flex-col gap-0.5">
      ${cardIds.map(
        (cardId, index) =>
          html`<li>
            <a
              href="#${cardId}"
              data-toc-link${cardId === currentCardId ? html` aria-current="true"` : ''}
              class="group flex h-8 items-center gap-3 rounded-lg px-3 text-sm text-neutral transition-colors hover:text-foreground aria-current:bg-card-hover aria-current:text-foreground"
            >
              <span
                class="w-5 font-mono text-xs text-neutral/70 tabular-nums group-aria-current:text-accent"
                >${String(index + 1).padStart(2, '0')}</span
              >
              ${cards[cardId].title}
            </a>
          </li>`
      )}
    </ol>
  </nav>`;
};
