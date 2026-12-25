import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import { getLocalizedUrl } from 'intlayer';
import type showcaseContent from '../showcase.content';
import { CodeViewer, type SourceFile } from './codeViewer';
import { Icon } from './icon';
import { SegmentedControl } from './segmentedControl';

/** Key of a card in the `showcase` dictionary. */
export type FeatureCardId = keyof (typeof showcaseContent)['content']['cards'];

type CardTab = 'demo' | 'code';

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');

/**
 * One feature, as a numbered section of the page: title, description, a link
 * to its docs, and a Demo / Code switch. The demo is the projected content.
 * Both tabs are rendered: the inactive one is only `hidden`, so crawlers and
 * AI agents read it.
 */
@Component({
  selector: 'app-feature-card',
  imports: [CodeViewer, Icon, IntlayerNodeComponent, SegmentedControl],
  template: `
    <section
      [id]="cardId()"
      [attr.aria-labelledby]="cardId() + '-title'"
      class="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10"
    >
      <header
        class="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]"
      >
        <div class="max-w-2xl min-w-0">
          <p class="font-mono text-xs text-neutral tabular-nums">
            {{ position() }} / {{ totalPosition() }}
          </p>
          <h2 [id]="cardId() + '-title'" class="mt-2 text-2xl font-medium">
            <intlayer-node [node]="cardContent().title" />
          </h2>
          <p class="mt-3 text-sm leading-6 text-neutral">
            <intlayer-node [node]="cardContent().description" />
          </p>
        </div>

        <div class="flex items-center gap-2">
          <app-segmented-control
            [label]="content().card.tabsLabel.value"
            [(value)]="tab"
            [options]="tabOptions()"
          />
          <a
            [href]="docsUrl()"
            target="_blank"
            rel="noopener"
            class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
          >
            <intlayer-node [node]="content().card.docs" />
            <svg appIcon="arrowUpRight" [size]="14"></svg>
          </a>
        </div>
      </header>

      <div class="mt-8">
        <div [hidden]="tab() !== 'demo'"><ng-content /></div>
        <div [hidden]="tab() !== 'code'">
          <app-code-viewer [sources]="sources()" />
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureCard {
  readonly cardId = input.required<FeatureCardId>();
  /** Position of the section, shown as `01 / 15`. */
  readonly index = input.required<number>();
  /** Number of sections on the page. */
  readonly total = input.required<number>();
  /** Path of the documentation page on intlayer.org, such as `doc/concept/variants`. */
  readonly docsPath = input.required<string>();
  readonly sources = input.required<readonly SourceFile[]>();

  protected readonly content = useIntlayer('showcase');
  private readonly locale = useLocale().locale;

  protected readonly tab = signal<CardTab>('demo');
  protected readonly cardContent = computed(
    () => this.content().cards[this.cardId()]
  );
  protected readonly position = computed(() => formatPosition(this.index()));
  protected readonly totalPosition = computed(() =>
    formatPosition(this.total())
  );
  protected readonly tabOptions = computed(() => [
    { value: 'demo' as const, label: this.content().card.demo },
    { value: 'code' as const, label: this.content().card.code },
  ]);
  protected readonly docsUrl = computed(() =>
    getLocalizedUrl(`https://intlayer.org/${this.docsPath()}`, this.locale())
  );
}
