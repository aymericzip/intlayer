import {
  IntlayerProviderContent,
  useIntlayer,
  useLocale,
} from 'solid-intlayer';
import { useCurrency } from 'solid-intlayer/format';
import { type Component, createSignal } from 'solid-js';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { SegmentedControl } from '../../components/ui/SegmentedControl';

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

const NamedVariants: Component = () => {
  const content = useIntlayer('variants-card');
  const [variant, setVariant] = createSignal<HeroVariant>('default');
  // The call-site selector picks one of the files declaring the `hero` key
  const hero = useIntlayer('hero', () => ({ variant: variant() }));

  return (
    <Panel title={content.named.title}>
      <p class="mb-3 text-sm text-neutral">{content.named.description}</p>
      <SegmentedControl
        label={content.variantLabel.value}
        value={variant()}
        onChange={setVariant}
        options={HERO_VARIANTS.map((heroVariant) => ({
          value: heroVariant,
          label: heroVariant,
        }))}
      />
      <CodeBlock
        code={`useIntlayer('hero', () => ({\n  variant: '${variant()}',\n}))`}
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      <div
        class={`mt-3 rounded-lg border p-5 transition-colors ${HERO_STYLES[variant()]}`}
      >
        <div class="font-mono text-xs text-neutral">{hero.eyebrow}</div>
        <div class="mt-1 text-lg font-medium">{hero.headline}</div>
        <button
          type="button"
          class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
        >
          {hero.cta}
        </button>
      </div>
    </Panel>
  );
};

const ObjectVariants: Component = () => {
  const content = useIntlayer('variants-card');
  const formatCurrency = useCurrency();
  const [productId, setProductId] = createSignal<ProductId>('headphones');
  const selectedProduct = () =>
    PRODUCTS.find((product) => product.id === productId()) ?? PRODUCTS[0];
  const product = useIntlayer('product', () => ({
    variant: selectedProduct(),
  }));

  return (
    <Panel title={content.object.title}>
      <p class="mb-3 text-sm text-neutral">{content.object.description}</p>
      <SegmentedControl
        label={content.variantLabel.value}
        value={productId()}
        onChange={setProductId}
        options={PRODUCTS.map(({ id }) => ({ value: id, label: id }))}
      />
      <CodeBlock
        code={`useIntlayer('product', () => ({\n  variant: {\n    id: '${selectedProduct().id}',\n    category: '${selectedProduct().category}',\n  },\n}))`}
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      {product && (
        <div class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4">
          <div>
            <div class="font-medium">{product.name}</div>
            <div class="text-sm text-neutral">{product.pitch}</div>
          </div>
          <div class="font-mono text-lg">
            {formatCurrency(product.price.value, { currency: 'EUR' })}
          </div>
        </div>
      )}
    </Panel>
  );
};

/** Reads `tone-message` without a selector: the provider's variant applies. */
const ToneMessage: Component = () => {
  const message = useIntlayer('tone-message');

  return (
    <div class="mt-3 rounded-lg border border-border p-4">
      <p class="text-sm">{message.greeting}</p>
      <button
        type="button"
        class="mt-2 rounded-lg border border-border px-3 py-1 text-xs"
      >
        {message.action}
      </button>
    </div>
  );
};

const AmbientVariant: Component = () => {
  const content = useIntlayer('variants-card');
  const { locale } = useLocale();
  const [tone, setTone] = createSignal<Tone>('default');

  return (
    <Panel title={content.ambient.title}>
      <p class="mb-3 text-sm text-neutral">{content.ambient.description}</p>
      <SegmentedControl
        label={content.variantLabel.value}
        value={tone()}
        onChange={setTone}
        options={TONES.map((toneOption) => ({
          value: toneOption,
          label: toneOption,
        }))}
      />
      <CodeBlock
        code={`<IntlayerProvider variant="${tone()}">\n  {/* useIntlayer('tone-message') */}\n</IntlayerProvider>`}
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      <IntlayerProviderContent locale={locale()} variant={tone()}>
        <ToneMessage />
      </IntlayerProviderContent>
    </Panel>
  );
};

/** Named, object and ambient variants. */
export const VariantsDemo: Component = () => (
  <div class="grid gap-4 xl:grid-cols-3">
    <NamedVariants />
    <ObjectVariants />
    <AmbientVariant />
  </div>
);
