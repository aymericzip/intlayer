import { getLocalizedUrl } from 'intlayer';
import { html, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { customElement, property, state } from 'lit/decorators.js';
import type showcaseContent from '../showcase.content';
import './CodeViewer';
import type { SourceFile } from './CodeViewer';
import { arrowUpRightIcon } from './icons';
import { segmentedControl } from './SegmentedControl';
import { ShowcaseElement } from './ShowcaseElement';
import { tabPanel } from './TabPanel';

/** Key of a card in the `showcase` dictionary. */
export type FeatureCardId = keyof (typeof showcaseContent)['content']['cards'];

type CardTab = 'demo' | 'code';

/** Writes a position as two digits: `1` → `01`. */
const formatPosition = (position: number): string =>
  String(position).padStart(2, '0');

/**
 * One feature, as a numbered section of the page: title, description, a link
 * to its docs, and a Demo / Code switch. The demo is a template given as a
 * property: light DOM elements have no `<slot>`.
 */
@customElement('feature-card')
export class FeatureCard extends ShowcaseElement {
  @property() cardId: FeatureCardId = 'locale';

  /** Position of the section, shown as `01 / 15`. */
  @property({ type: Number }) index = 1;

  /** Number of sections on the page. */
  @property({ type: Number }) total = 1;

  /** Path of the documentation page on intlayer.org, such as `doc/concept/variants`. */
  @property() docsPath = '';

  @property({ attribute: false }) sources: readonly SourceFile[] = [];

  @property({ attribute: false }) demo?: TemplateResult;

  @state() private tab: CardTab = 'demo';

  private readonly content = useIntlayer('showcase').observe(this);

  private readonly locale = useLocale(this);

  protected override render(): TemplateResult {
    const { cards, card } = this.content;
    const { cardId } = this;
    const { title, description } = cards[cardId];

    return html`<section
      id=${cardId}
      aria-labelledby="${cardId}-title"
      class="scroll-mt-14 border-b border-border px-6 py-12 sm:px-10"
    >
      <header
        class="grid items-start gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto]"
      >
        <div class="max-w-2xl min-w-0">
          <p class="font-mono text-xs text-neutral tabular-nums">
            ${formatPosition(this.index)} / ${formatPosition(this.total)}
          </p>
          <h2 id="${cardId}-title" class="mt-2 text-2xl font-medium">
            ${title}
          </h2>
          <p class="mt-3 text-sm leading-6 text-neutral">${description}</p>
        </div>

        <div class="flex items-center gap-2">
          ${segmentedControl<CardTab>({
            label: card.tabsLabel.value,
            value: this.tab,
            onChange: (tab) => {
              this.tab = tab;
            },
            options: [
              { value: 'demo', label: card.demo },
              { value: 'code', label: card.code },
            ],
          })}
          <a
            href=${getLocalizedUrl(
              `https://intlayer.org/${this.docsPath}`,
              this.locale.locale
            )}
            target="_blank"
            rel="noopener"
            class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
          >
            ${card.docs} ${arrowUpRightIcon({ size: 14 })}
          </a>
        </div>
      </header>

      <div class="mt-8">
        ${tabPanel(this.tab === 'demo', this.demo)}
        ${tabPanel(
          this.tab === 'code',
          html`<code-viewer .sources=${this.sources}></code-viewer>`
        )}
      </div>
    </section>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'feature-card': FeatureCard;
  }
}
