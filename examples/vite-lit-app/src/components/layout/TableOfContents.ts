import { html, nothing, type TemplateResult } from 'lit';
import { useIntlayer } from 'lit-intlayer';
import { useTracker } from 'lit-intlayer/analytics';
import { customElement, property, state } from 'lit/decorators.js';
import { cn } from '../ui/cn';
import type { FeatureCardId } from '../ui/FeatureCard';
import { ShowcaseElement } from '../ui/ShowcaseElement';
import { trackSectionViews } from './trackSectionViews';

/**
 * Sticky list of the cards. The card in view is highlighted, tracked with an
 * `IntersectionObserver`.
 */
@customElement('table-of-contents')
export class TableOfContents extends ShowcaseElement {
  @property({ attribute: false }) cardIds: readonly FeatureCardId[] = [];

  @state() private activeId?: FeatureCardId;

  private readonly content = useIntlayer('showcase').observe(this);

  private readonly tracker = useTracker();

  private cardObserver?: IntersectionObserver;

  private stopTrackingSections?: () => void;

  private observationFrame = 0;

  override connectedCallback(): void {
    super.connectedCallback();
    // The cards render after this list: observe them on the next frame
    this.observationFrame = requestAnimationFrame(() => this.observeCards());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    cancelAnimationFrame(this.observationFrame);
    this.cardObserver?.disconnect();
    this.stopTrackingSections?.();
  }

  private observeCards(): void {
    this.cardObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);

        if (visibleEntry) {
          this.activeId = visibleEntry.target.id as FeatureCardId;
        }
      },
      // A card is active while it crosses the upper third of the viewport
      { rootMargin: '-20% 0px -70% 0px' }
    );

    for (const cardId of this.cardIds) {
      const element = document.getElementById(cardId);
      if (element) this.cardObserver.observe(element);
    }

    this.stopTrackingSections = trackSectionViews(
      this.cardIds,
      this.tracker.track
    );
  }

  protected override render(): TemplateResult {
    const { cards, tableOfContents } = this.content;
    const activeId = this.activeId ?? this.cardIds[0];

    return html`<nav aria-label=${tableOfContents.value}>
      <div class="mb-2 px-3 text-xs text-neutral">${tableOfContents}</div>
      <ol class="flex flex-col gap-0.5">
        ${this.cardIds.map(
          (cardId, index) =>
            html`<li>
              <a
                href="#${cardId}"
                aria-current=${cardId === activeId ? 'true' : nothing}
                class=${cn(
                  'group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                  cardId === activeId
                    ? 'bg-card-hover text-foreground'
                    : 'text-neutral hover:text-foreground'
                )}
              >
                <span
                  class=${cn(
                    'w-5 font-mono text-xs tabular-nums',
                    cardId === activeId ? 'text-accent' : 'text-neutral/70'
                  )}
                >
                  ${String(index + 1).padStart(2, '0')}
                </span>
                ${cards[cardId].title}
              </a>
            </li>`
        )}
      </ol>
    </nav>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'table-of-contents': TableOfContents;
  }
}
