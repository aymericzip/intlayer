import { useIntlayer } from 'remix-intlayer';
import { useCurrency } from 'remix-intlayer/format';
import { Frame, type Handle, type RemixNode } from 'remix/component';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Panel } from '../../components/ui/Panel';
import { TabControl } from '../../components/ui/public/TabControl';
import { TabPanel } from '../../components/ui/TabPanel';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';

const HERO_VARIANTS = ['default', 'promo', 'holiday'] as const;
const PRODUCTS = [
  { id: 'headphones', category: 'audio' },
  { id: 'watch', category: 'wearables' },
  { id: 'keyboard', category: 'desk' },
] as const;
export const TONES = ['default', 'casual'] as const;

type HeroVariant = (typeof HERO_VARIANTS)[number];
type Product = (typeof PRODUCTS)[number];
export type Tone = (typeof TONES)[number];

const HERO_STYLES: Record<HeroVariant, string> = {
  default: 'border-border bg-background',
  promo: 'border-accent/30 bg-accent/8',
  holiday: 'border-success/30 bg-success/8',
};

type VariantPanelProps = {
  title: string;
  description: string;
  panelIdPrefix: string;
  values: readonly string[];
  /** The panel of one value: the call and its output. */
  renderValue: (value: string) => RemixNode;
};

/**
 * A panel of variants: every variant is read on the server and rendered in
 * the HTML; the tabs only show one of them.
 */
const VariantPanel = (handle: Handle<VariantPanelProps>) => () => {
  const { variantLabel } = useIntlayer('variants-card');
  const { title, description, panelIdPrefix, values, renderValue } =
    handle.props;

  return (
    <Panel title={title}>
      <p class="mb-3 text-sm text-neutral">{description}</p>
      <TabControl
        label={variantLabel}
        defaultValue={values[0] ?? ''}
        panelIdPrefix={panelIdPrefix}
        options={values.map((value) => ({ value, label: value }))}
      />
      {values.map((value, index) => (
        <TabPanel
          key={value}
          panelIdPrefix={panelIdPrefix}
          value={value}
          isActive={index === 0}
        >
          {renderValue(value)}
        </TabPanel>
      ))}
    </Panel>
  );
};

const HeroPreview = (handle: Handle<{ variant: HeroVariant }>) => () => {
  const { variant } = handle.props;
  // The call-site selector picks one of the files declaring the `hero` key
  const hero = useIntlayer('hero', { variant });

  return (
    <>
      <CodeBlock
        code={`useIntlayer('hero', {\n  variant: '${variant}',\n})`}
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      <div class={`mt-3 rounded-lg border p-5 ${HERO_STYLES[variant]}`}>
        <div class="font-mono text-xs text-neutral">{hero.eyebrow}</div>
        <div class="mt-1 text-lg font-medium">{hero.headline}</div>
        <button
          type="button"
          class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
        >
          {hero.cta}
        </button>
      </div>
    </>
  );
};

const ProductPreview = (handle: Handle<{ product: Product }>) => () => {
  const { product: selectedProduct } = handle.props;
  const formatCurrency = useCurrency();
  // The whole object must match the variant of a file
  const product = useIntlayer('product', { variant: selectedProduct });

  return (
    <>
      <CodeBlock
        code={`useIntlayer('product', {\n  variant: {\n    id: '${selectedProduct.id}',\n    category: '${selectedProduct.category}',\n  },\n})`}
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      {product && (
        <div class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4">
          <div>
            <div class="font-medium">{product.name}</div>
            <div class="text-sm text-neutral">{product.pitch}</div>
          </div>
          <div class="font-mono text-lg">
            {formatCurrency(product.price, { currency: 'EUR' })}
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Reads `tone-message` without a selector: the ambient variant of the
 * request applies, set by `setVariant()` in the route of the frame.
 */
export const ToneMessage = (_handle: Handle) => () => {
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

/** One tone: a frame whose request sets that ambient variant. */
const TonePreview = (handle: Handle<{ tone: Tone }>) => () => {
  const { tone } = handle.props;

  return (
    <>
      <CodeBlock
        code={`// Route of the frame\nsetVariant('${tone}');\n\n// Any component of that request\nuseIntlayer('tone-message')`}
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      />
      <Frame
        src={`${getDemoFrameUrl(routes.demos.toneMessage.href())}?tone=${tone}`}
      />
    </>
  );
};

const findProduct = (id: string): Product =>
  PRODUCTS.find((product) => product.id === id) ?? PRODUCTS[0];

/** Named, object and ambient variants. */
export const VariantsDemo = (_handle: Handle) => () => {
  const { named, object, ambient } = useIntlayer('variants-card');

  return (
    <div class="grid gap-4 xl:grid-cols-3">
      <VariantPanel
        title={named.title}
        description={named.description}
        panelIdPrefix="variants-hero"
        values={HERO_VARIANTS}
        renderValue={(variant) => (
          <HeroPreview variant={variant as HeroVariant} />
        )}
      />
      <VariantPanel
        title={object.title}
        description={object.description}
        panelIdPrefix="variants-product"
        values={PRODUCTS.map(({ id }) => id)}
        renderValue={(id) => <ProductPreview product={findProduct(id)} />}
      />
      <VariantPanel
        title={ambient.title}
        description={ambient.description}
        panelIdPrefix="variants-tone"
        values={TONES}
        renderValue={(tone) => <TonePreview tone={tone as Tone} />}
      />
    </div>
  );
};
