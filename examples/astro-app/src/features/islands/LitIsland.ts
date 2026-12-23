import type { LocalesValues } from 'intlayer';
import {
  html,
  LitElement,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { installIntlayer, useIntlayer } from 'lit-intlayer';
import {
  ISLAND_BUTTON_CLASS_NAME,
  ISLAND_CLASS_NAME,
} from './islandClassNames';

/** `<lit-island>`: a web component, which takes the locale of the page. */
export class LitIsland extends LitElement {
  static override properties = {
    locale: { type: String },
    count: { state: true },
  };

  declare locale: LocalesValues;

  declare count: number;

  private readonly content = useIntlayer('islands-demo').observe(this);

  constructor() {
    super();
    this.count = 0;
  }

  /** Light DOM: the Tailwind classes of the page apply. */
  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has('locale')) {
      installIntlayer({ locale: this.locale });
    }
  }

  protected override render(): TemplateResult {
    const { counter, increment } = this.content;

    return html`<div class=${ISLAND_CLASS_NAME}>
      <span>${counter({ count: this.count })}</span>
      <button
        type="button"
        class=${ISLAND_BUTTON_CLASS_NAME}
        @click=${() => {
          this.count += 1;
        }}
      >
        ${increment}
      </button>
    </div>`;
  }
}

if (!customElements.get('lit-island')) {
  customElements.define('lit-island', LitIsland);
}
