import { type FC, useState } from 'react';
import {
  IntlayerProviderContent,
  useIntlayer,
  useLocale,
} from 'react-intlayer';
import { useCurrency } from 'react-intlayer/format';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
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

const NamedVariants: FC = () => {
  const { named, variantLabel } = useIntlayer('variants-card');
  const [variant, setVariant] = useState<HeroVariant>('default');
  // The call-site selector picks one of the files declaring the `hero` key
  const hero = useIntlayer('hero', { variant });

  return (
    <Panel title={named.title}>
      <p className="mb-3 text-sm text-neutral">{named.description}</p>
      <SegmentedControl
        label={variantLabel.value}
        value={variant}
        onChange={setVariant}
        options={HERO_VARIANTS.map((heroVariant) => ({
          value: heroVariant,
          label: heroVariant,
        }))}
      />
      <CodeBlock
        code={`useIntlayer('hero', {\n  variant: '${variant}',\n})`}
        className="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      <div
        className={`mt-3 rounded-lg border p-5 transition-colors ${HERO_STYLES[variant]}`}
      >
        <div className="font-mono text-xs text-neutral">{hero.eyebrow}</div>
        <div className="mt-1 text-lg font-medium">{hero.headline}</div>
        <button
          type="button"
          className="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
        >
          {hero.cta}
        </button>
      </div>
    </Panel>
  );
};

const ObjectVariants: FC = () => {
  const { object, variantLabel } = useIntlayer('variants-card');
  const formatCurrency = useCurrency();
  const [productId, setProductId] = useState<ProductId>('headphones');
  const selectedProduct =
    PRODUCTS.find((product) => product.id === productId) ?? PRODUCTS[0];
  const product = useIntlayer('product', { variant: selectedProduct });

  return (
    <Panel title={object.title}>
      <p className="mb-3 text-sm text-neutral">{object.description}</p>
      <SegmentedControl
        label={variantLabel.value}
        value={productId}
        onChange={setProductId}
        options={PRODUCTS.map(({ id }) => ({ value: id, label: id }))}
      />
      <CodeBlock
        code={`useIntlayer('product', {\n  variant: {\n    id: '${selectedProduct.id}',\n    category: '${selectedProduct.category}',\n  },\n})`}
        className="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      {product && (
        <div className="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4">
          <div>
            <div className="font-medium">{product.name}</div>
            <div className="text-sm text-neutral">{product.pitch}</div>
          </div>
          <div className="font-mono text-lg">
            {formatCurrency(product.price.value, { currency: 'EUR' })}
          </div>
        </div>
      )}
    </Panel>
  );
};

/** Reads `tone-message` without a selector: the provider's variant applies. */
const ToneMessage: FC = () => {
  const message = useIntlayer('tone-message');

  return (
    <div className="mt-3 rounded-lg border border-border p-4">
      <p className="text-sm">{message.greeting}</p>
      <button
        type="button"
        className="mt-2 rounded-lg border border-border px-3 py-1 text-xs"
      >
        {message.action}
      </button>
    </div>
  );
};

const AmbientVariant: FC = () => {
  const { ambient, variantLabel } = useIntlayer('variants-card');
  const { locale } = useLocale();
  const [tone, setTone] = useState<Tone>('default');

  return (
    <Panel title={ambient.title}>
      <p className="mb-3 text-sm text-neutral">{ambient.description}</p>
      <SegmentedControl
        label={variantLabel.value}
        value={tone}
        onChange={setTone}
        options={TONES.map((toneOption) => ({
          value: toneOption,
          label: toneOption,
        }))}
      />
      <CodeBlock
        code={`<IntlayerProvider variant="${tone}">\n  {/* useIntlayer('tone-message') */}\n</IntlayerProvider>`}
        className="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      <IntlayerProviderContent locale={locale} variant={tone}>
        <ToneMessage />
      </IntlayerProviderContent>
    </Panel>
  );
};

/** Named, object and ambient variants. */
const VariantsDemoContent: FC = () => (
  <div className="grid gap-4 xl:grid-cols-3">
    <NamedVariants />
    <ObjectVariants />
    <AmbientVariant />
  </div>
);

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const VariantsDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <VariantsDemoContent />
  </IntlayerIsland>
);
