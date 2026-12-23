import { getIntlayerClient, useIntlayer } from 'vanilla-intlayer';
import { useCurrency } from 'vanilla-intlayer/format';
import { codeBlock } from '../../components/ui/codeBlock';
import { defineRegion } from '../../components/ui/dom';
import { cn, html, type SafeHtml } from '../../components/ui/html';
import { panel } from '../../components/ui/panel';
import {
  defineChoiceAction,
  segmentedControl,
} from '../../components/ui/segmentedControl';

const HERO_VARIANTS = ['default', 'promo', 'holiday'] as const;
const PRODUCTS = [
  { id: 'headphones', category: 'audio' },
  { id: 'watch', category: 'wearables' },
  { id: 'keyboard', category: 'desk' },
] as const;
const PRODUCT_IDS = PRODUCTS.map(({ id }) => id);
const TONES = ['default', 'casual'] as const;

type HeroVariant = (typeof HERO_VARIANTS)[number];
type ProductId = (typeof PRODUCTS)[number]['id'];
type Tone = (typeof TONES)[number];

const HERO_STYLES: Record<HeroVariant, string> = {
  default: 'border-border bg-background',
  promo: 'border-accent/30 bg-accent/8',
  holiday: 'border-success/30 bg-success/8',
};

/** Choices of the three panels, kept across renders. */
const state = {
  heroVariant: 'default' as HeroVariant,
  productId: 'headphones' as ProductId,
  tone: 'default' as Tone,
};

const codeClassName = 'mt-3 wrap-break-word whitespace-pre-wrap';

/** Named variant: the call-site selector picks one of the `hero` files. */
const namedOutputRegion = defineRegion('variants-named', () => {
  const variant = state.heroVariant;
  // A function selector is called again on each read
  const hero = useIntlayer('hero', () => ({ variant: state.heroVariant }));

  return html`${codeBlock({
      code: `useIntlayer('hero', () => ({\n  variant: '${variant}',\n}))`,
      className: codeClassName,
    })}
    <div
      class="${cn('mt-3 rounded-lg border p-5 transition-colors', HERO_STYLES[variant])}"
    >
      <div class="font-mono text-xs text-neutral">${hero.eyebrow}</div>
      <div class="mt-1 text-lg font-medium">${hero.headline}</div>
      <button
        type="button"
        class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
      >
        ${hero.cta}
      </button>
    </div>`;
});

/** Object variant: the selector matches the fields of the variant object. */
const objectOutputRegion = defineRegion('variants-object', () => {
  const selectedProduct =
    PRODUCTS.find((product) => product.id === state.productId) ?? PRODUCTS[0];
  const product = useIntlayer('product', () => ({ variant: selectedProduct }));
  const formatCurrency = useCurrency();

  return html`${codeBlock({
      code: `useIntlayer('product', () => ({\n  variant: {\n    id: '${selectedProduct.id}',\n    category: '${selectedProduct.category}',\n  },\n}))`,
      className: codeClassName,
    })}
    <div
      class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4"
    >
      <div>
        <div class="font-medium">${product.name}</div>
        <div class="text-sm text-neutral">${product.pitch}</div>
      </div>
      <div class="font-mono text-lg">
        ${formatCurrency(product.price.value, { currency: 'EUR' })}
      </div>
    </div>`;
});

/**
 * Ambient variant: `useIntlayer('tone-message')` has no selector, so it reads
 * the variant of the client, set once with `setVariant()`.
 */
const ambientOutputRegion = defineRegion('variants-ambient', () => {
  const message = useIntlayer('tone-message');

  return html`${codeBlock({
      code: `getIntlayerClient().setVariant('${state.tone}');\n\nuseIntlayer('tone-message').greeting`,
      className: codeClassName,
    })}
    <div class="mt-3 rounded-lg border border-border p-4">
      <p class="text-sm">${message.greeting}</p>
      <button
        type="button"
        class="mt-2 rounded-lg border border-border px-3 py-1 text-xs"
      >
        ${message.action}
      </button>
    </div>`;
});

const HERO_ACTION = defineChoiceAction(
  'variants:hero',
  HERO_VARIANTS,
  (heroVariant) => {
    state.heroVariant = heroVariant;
    namedOutputRegion.refresh();
  }
);

const PRODUCT_ACTION = defineChoiceAction(
  'variants:product',
  PRODUCT_IDS,
  (productId) => {
    state.productId = productId;
    objectOutputRegion.refresh();
  }
);

const TONE_ACTION = defineChoiceAction('variants:tone', TONES, (tone) => {
  state.tone = tone;
  // `default` is the variant of the files without one: no ambient variant
  getIntlayerClient().setVariant(tone === 'default' ? undefined : tone);
  ambientOutputRegion.refresh();
});

/** Named, object and ambient variants. */
export const renderVariantsDemo = (): SafeHtml => {
  const { named, object, ambient, variantLabel } = useIntlayer('variants-card');

  return html`<div class="grid gap-4 xl:grid-cols-3">
    ${panel({
      title: named.title,
      content: html`<p class="mb-3 text-sm text-neutral">
          ${named.description}
        </p>
        ${segmentedControl({
          label: variantLabel.value,
          value: state.heroVariant,
          action: HERO_ACTION,
          options: HERO_VARIANTS.map((heroVariant) => ({
            value: heroVariant,
            label: heroVariant,
          })),
        })}
        ${namedOutputRegion.render()}`,
    })}
    ${panel({
      title: object.title,
      content: html`<p class="mb-3 text-sm text-neutral">
          ${object.description}
        </p>
        ${segmentedControl({
          label: variantLabel.value,
          value: state.productId,
          action: PRODUCT_ACTION,
          options: PRODUCT_IDS.map((productId) => ({
            value: productId,
            label: productId,
          })),
        })}
        ${objectOutputRegion.render()}`,
    })}
    ${panel({
      title: ambient.title,
      content: html`<p class="mb-3 text-sm text-neutral">
          ${ambient.description}
        </p>
        ${segmentedControl({
          label: variantLabel.value,
          value: state.tone,
          action: TONE_ACTION,
          options: TONES.map((tone) => ({ value: tone, label: tone })),
        })}
        ${ambientOutputRegion.render()}`,
    })}
  </div>`;
};
