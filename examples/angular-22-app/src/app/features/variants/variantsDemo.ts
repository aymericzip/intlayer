import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  INTLAYER_TOKEN,
  IntlayerNodeComponent,
  IntlayerProvider,
  useIntlayer,
} from 'angular-intlayer';
import { useCurrency } from 'angular-intlayer/format';
import { CodeBlock } from '../../components/ui/codeBlock';
import { Panel } from '../../components/ui/panel';
import { SegmentedControl } from '../../components/ui/segmentedControl';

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

const toOptions = <Value extends string>(values: readonly Value[]) =>
  values.map((value) => ({ value, label: value }));

/** A named variant per file declaring the `hero` key. */
@Component({
  selector: 'app-named-variants',
  imports: [CodeBlock, IntlayerNodeComponent, Panel, SegmentedControl],
  template: `
    <app-panel [heading]="content().named.title">
      <p class="mb-3 text-sm text-neutral">
        <intlayer-node [node]="content().named.description" />
      </p>
      <app-segmented-control
        [label]="content().variantLabel.value"
        [(value)]="variant"
        [options]="variantOptions"
      />
      <pre
        appCodeBlock
        [code]="snippet()"
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      ></pre>
      <div
        class="mt-3 rounded-lg border p-5 transition-colors"
        [class]="heroStyles[variant()]"
      >
        <div class="font-mono text-xs text-neutral">
          <intlayer-node [node]="hero().eyebrow" />
        </div>
        <div class="mt-1 text-lg font-medium">
          <intlayer-node [node]="hero().headline" />
        </div>
        <button
          type="button"
          class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
        >
          <intlayer-node [node]="hero().cta" />
        </button>
      </div>
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NamedVariants {
  protected readonly content = useIntlayer('variants-card');
  protected readonly variantOptions = toOptions(HERO_VARIANTS);
  protected readonly heroStyles = HERO_STYLES;
  protected readonly variant = signal<HeroVariant>('default');

  // The call-site selector picks one of the files declaring the `hero` key.
  // The function runs in the computed, so the content follows `variant`.
  protected readonly hero = useIntlayer('hero', () => ({
    variant: this.variant(),
  }));
  protected readonly snippet = computed(
    () => `useIntlayer('hero', () => ({\n  variant: '${this.variant()}',\n}))`
  );
}

/** An object variant: the file whose fields match the selector. */
@Component({
  selector: 'app-object-variants',
  imports: [CodeBlock, IntlayerNodeComponent, Panel, SegmentedControl],
  template: `
    <app-panel [heading]="content().object.title">
      <p class="mb-3 text-sm text-neutral">
        <intlayer-node [node]="content().object.description" />
      </p>
      <app-segmented-control
        [label]="content().variantLabel.value"
        [(value)]="productId"
        [options]="productOptions"
      />
      <pre
        appCodeBlock
        [code]="snippet()"
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      ></pre>
      @if (product(); as product) {
        <div
          class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4"
        >
          <div>
            <div class="font-medium">
              <intlayer-node [node]="product.name" />
            </div>
            <div class="text-sm text-neutral">
              <intlayer-node [node]="product.pitch" />
            </div>
          </div>
          <div class="font-mono text-lg">
            {{ formatCurrency()(product.price.value, { currency: 'EUR' }) }}
          </div>
        </div>
      }
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ObjectVariants {
  protected readonly content = useIntlayer('variants-card');
  protected readonly formatCurrency = useCurrency();
  protected readonly productOptions = toOptions(PRODUCTS.map(({ id }) => id));
  protected readonly productId = signal<ProductId>('headphones');

  private readonly selectedProduct = computed(
    () =>
      PRODUCTS.find((product) => product.id === this.productId()) ?? PRODUCTS[0]
  );
  // Resolved when the whole `{ id, category }` object matches a file
  protected readonly product = useIntlayer('product', () => ({
    variant: this.selectedProduct(),
  }));
  protected readonly snippet = computed(() => {
    const { id, category } = this.selectedProduct();

    return `useIntlayer('product', () => ({\n  variant: {\n    id: '${id}',\n    category: '${category}',\n  },\n}))`;
  });
}

/**
 * A provider of its own for this component and its children: the locale of
 * the page, and a variant set here.
 */
const provideScopedIntlayer = () => ({
  provide: INTLAYER_TOKEN,
  useFactory: () => {
    const pageIntlayer = inject(INTLAYER_TOKEN, { skipSelf: true });
    const scopedIntlayer = new IntlayerProvider();

    scopedIntlayer.setLocale(pageIntlayer.locale());
    effect(() => scopedIntlayer.setLocale(pageIntlayer.locale()));

    return scopedIntlayer;
  },
});

/** The ambient variant: `useIntlayer` without a selector follows the provider. */
@Component({
  selector: 'app-ambient-variant',
  imports: [CodeBlock, IntlayerNodeComponent, Panel, SegmentedControl],
  providers: [provideScopedIntlayer()],
  template: `
    <app-panel [heading]="content().ambient.title">
      <p class="mb-3 text-sm text-neutral">
        <intlayer-node [node]="content().ambient.description" />
      </p>
      <app-segmented-control
        [label]="content().variantLabel.value"
        [(value)]="tone"
        [options]="toneOptions"
      />
      <pre
        appCodeBlock
        [code]="snippet()"
        class="mt-3 wrap-break-word whitespace-pre-wrap"
      ></pre>
      <div class="mt-3 rounded-lg border border-border p-4">
        <p class="text-sm"><intlayer-node [node]="message().greeting" /></p>
        <button
          type="button"
          class="mt-2 rounded-lg border border-border px-3 py-1 text-xs"
        >
          <intlayer-node [node]="message().action" />
        </button>
      </div>
    </app-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AmbientVariant {
  protected readonly content = useIntlayer('variants-card');
  // No selector: the variant of the provider applies
  protected readonly message = useIntlayer('tone-message');
  protected readonly toneOptions = toOptions(TONES);
  protected readonly tone = signal<Tone>('default');
  protected readonly snippet = computed(
    () =>
      `// providers: a scoped INTLAYER_TOKEN\ninject(INTLAYER_TOKEN).setVariant('${this.tone()}');\n// useIntlayer('tone-message') follows it`
  );

  constructor() {
    const intlayer = inject(INTLAYER_TOKEN);

    effect(() => intlayer.setVariant(this.tone()));
  }
}

/** Named, object and ambient variants. */
@Component({
  selector: 'app-variants-demo',
  imports: [AmbientVariant, NamedVariants, ObjectVariants],
  template: `
    <app-named-variants />
    <app-object-variants />
    <app-ambient-variant />
  `,
  host: { class: 'grid gap-4 xl:grid-cols-3' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VariantsDemo {}
