import { html, type TemplateResult } from 'lit';
import { getIntlayerClient, useIntlayer } from 'lit-intlayer';
import { useCurrency } from 'lit-intlayer/format';
import { customElement, state } from 'lit/decorators.js';
import '../../components/ui/CodeBlock';
import { cn } from '../../components/ui/cn';
import { panel } from '../../components/ui/Panel';
import { segmentedControl } from '../../components/ui/SegmentedControl';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';

const HERO_VARIANTS = ['default', 'promo', 'holiday'] as const;
const PRODUCTS = [
  { id: 'headphones', category: 'audio' },
  { id: 'watch', category: 'wearables' },
  { id: 'keyboard', category: 'desk' },
] as const;
const TONES = ['default', 'casual'] as const;

type HeroVariant = (typeof HERO_VARIANTS)[number];
type ProductId = (typeof PRODUCTS)[number]['id'];
type Tone = (typeof TONES)[number];

const HERO_STYLES: Record<HeroVariant, string> = {
  default: 'border-border bg-background',
  promo: 'border-accent/30 bg-accent/8',
  holiday: 'border-success/30 bg-success/8',
};

const SNIPPET_CLASS_NAME = 'mt-3 block wrap-break-word whitespace-pre-wrap';

/**
 * Named, object and ambient variants.
 *
 * A function selector is called again before each update, so the content
 * follows the `@state` fields it reads.
 */
@customElement('variants-demo')
export class VariantsDemo extends ShowcaseElement {
  @state() private heroVariant: HeroVariant = 'default';

  @state() private productId: ProductId = 'headphones';

  @state() private tone: Tone = 'default';

  private readonly content = useIntlayer('variants-card').observe(this);

  // The call-site selector picks one of the files declaring the `hero` key
  private readonly hero = useIntlayer('hero', () => ({
    variant: this.heroVariant,
  })).observe(this);

  // Object variants: the whole `{ id, category }` object must match
  private readonly product = useIntlayer('product', () => ({
    variant: this.selectedProduct,
  })).observe(this);

  // No selector: the ambient variant of the Intlayer client applies
  private readonly toneMessage = useIntlayer('tone-message').observe(this);

  private readonly formatCurrency = useCurrency(this);

  private get selectedProduct(): (typeof PRODUCTS)[number] {
    return (
      PRODUCTS.find((product) => product.id === this.productId) ?? PRODUCTS[0]
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // The ambient variant is app-wide: leave no tone behind
    if (this.tone !== 'default') getIntlayerClient().setVariant(undefined);
  }

  /** Sets the ambient variant of the `tone-message` key only. */
  private readonly setTone = (tone: Tone): void => {
    this.tone = tone;
    getIntlayerClient().setVariant(
      tone === 'default' ? undefined : { 'tone-message': tone }
    );
  };

  private renderNamedVariants(): TemplateResult {
    const { named, variantLabel } = this.content;
    const { hero } = this;

    return panel(
      { title: named.title },
      html`<p class="mb-3 text-sm text-neutral">${named.description}</p>
        ${segmentedControl<HeroVariant>({
          label: variantLabel.value,
          value: this.heroVariant,
          onChange: (heroVariant) => {
            this.heroVariant = heroVariant;
          },
          options: HERO_VARIANTS.map((heroVariant) => ({
            value: heroVariant,
            label: heroVariant,
          })),
        })}
        <code-block
          .code=${`useIntlayer('hero', () => ({\n  variant: '${this.heroVariant}',\n}))`}
          blockClass=${SNIPPET_CLASS_NAME}
        ></code-block>
        <div
          class=${cn(
            'mt-3 rounded-lg border p-5 transition-colors',
            HERO_STYLES[this.heroVariant]
          )}
        >
          <div class="font-mono text-xs text-neutral">${hero.eyebrow}</div>
          <div class="mt-1 text-lg font-medium">${hero.headline}</div>
          <button
            type="button"
            class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
          >
            ${hero.cta}
          </button>
        </div>`
    );
  }

  private renderObjectVariants(): TemplateResult {
    const { object, variantLabel } = this.content;
    const { product, selectedProduct } = this;

    return panel(
      { title: object.title },
      html`<p class="mb-3 text-sm text-neutral">${object.description}</p>
        ${segmentedControl<ProductId>({
          label: variantLabel.value,
          value: this.productId,
          onChange: (productId) => {
            this.productId = productId;
          },
          options: PRODUCTS.map(({ id }) => ({ value: id, label: id })),
        })}
        <code-block
          .code=${`useIntlayer('product', () => ({\n  variant: {\n    id: '${selectedProduct.id}',\n    category: '${selectedProduct.category}',\n  },\n}))`}
          blockClass=${SNIPPET_CLASS_NAME}
        ></code-block>
        <div
          class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4"
        >
          <div>
            <div class="font-medium">${product.name}</div>
            <div class="text-sm text-neutral">${product.pitch}</div>
          </div>
          <div class="font-mono text-lg">
            ${this.formatCurrency.value(product.price.value, {
              currency: 'EUR',
            })}
          </div>
        </div>`
    );
  }

  private renderAmbientVariant(): TemplateResult {
    const { ambient, variantLabel } = this.content;
    const message = this.toneMessage;

    return panel(
      { title: ambient.title },
      html`<p class="mb-3 text-sm text-neutral">${ambient.description}</p>
        ${segmentedControl<Tone>({
          label: variantLabel.value,
          value: this.tone,
          onChange: this.setTone,
          options: TONES.map((toneOption) => ({
            value: toneOption,
            label: toneOption,
          })),
        })}
        <code-block
          .code=${
            this.tone === 'default'
              ? "getIntlayerClient().setVariant(undefined);\n// useIntlayer('tone-message')"
              : `getIntlayerClient().setVariant({\n  'tone-message': '${this.tone}',\n});\n// useIntlayer('tone-message')`
          }
          blockClass=${SNIPPET_CLASS_NAME}
        ></code-block>
        <div class="mt-3 rounded-lg border border-border p-4">
          <p class="text-sm">${message.greeting}</p>
          <button
            type="button"
            class="mt-2 rounded-lg border border-border px-3 py-1 text-xs"
          >
            ${message.action}
          </button>
        </div>`
    );
  }

  protected override render(): TemplateResult {
    return html`<div class="grid gap-4 xl:grid-cols-3">
      ${this.renderNamedVariants()} ${this.renderObjectVariants()}
      ${this.renderAmbientVariant()}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'variants-demo': VariantsDemo;
  }
}
