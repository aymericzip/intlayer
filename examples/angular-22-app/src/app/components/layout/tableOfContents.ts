import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { IntlayerNodeComponent, useIntlayer } from 'angular-intlayer';
import { useTracker } from 'angular-intlayer/analytics';
import type { FeatureCardId } from '../ui/featureCard';
import { trackSectionViews } from './trackSectionViews';

/**
 * Sticky list of the cards. The card in view is highlighted, tracked with an
 * `IntersectionObserver`.
 */
@Component({
  selector: 'app-table-of-contents',
  imports: [IntlayerNodeComponent],
  template: `
    <nav [attr.aria-label]="content().tableOfContents.value">
      <div class="mb-2 px-3 text-xs text-neutral">
        <intlayer-node [node]="content().tableOfContents" />
      </div>
      <ol class="flex flex-col gap-0.5">
        @for (cardId of cardIds(); track cardId; let index = $index) {
          <li>
            <a
              [href]="'#' + cardId"
              [attr.aria-current]="cardId === currentId() ? 'true' : null"
              class="group flex h-8 items-center gap-3 rounded-lg px-3 text-sm transition-colors"
              [class]="
                cardId === currentId()
                  ? 'bg-card-hover text-foreground'
                  : 'text-neutral hover:text-foreground'
              "
            >
              <span
                class="w-5 font-mono text-xs tabular-nums"
                [class]="
                  cardId === currentId() ? 'text-accent' : 'text-neutral/70'
                "
              >
                {{ (index + 1).toString().padStart(2, '0') }}
              </span>
              <intlayer-node [node]="content().cards[cardId].title" />
            </a>
          </li>
        }
      </ol>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableOfContents {
  readonly cardIds = input.required<readonly FeatureCardId[]>();

  protected readonly content = useIntlayer('showcase');
  private readonly activeId = signal<FeatureCardId | undefined>(undefined);
  /** The first card is active until another one is scrolled into view. */
  protected readonly currentId = computed(
    () => this.activeId() ?? this.cardIds()[0]
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    const { track } = useTracker();

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntry = entries.find((entry) => entry.isIntersecting);

          if (visibleEntry) {
            this.activeId.set(visibleEntry.target.id as FeatureCardId);
          }
        },
        // A card is active while it crosses the upper third of the viewport
        { rootMargin: '-20% 0px -70% 0px' }
      );

      for (const cardId of this.cardIds()) {
        const element = document.getElementById(cardId);
        if (element) observer.observe(element);
      }

      destroyRef.onDestroy(() => observer.disconnect());
      destroyRef.onDestroy(trackSectionViews(this.cardIds(), track));
    });
  }
}
