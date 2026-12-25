<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import { useCurrency } from 'svelte-intlayer/format';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
const PRODUCTS = [
  { id: 'headphones', category: 'audio' },
  { id: 'watch', category: 'wearables' },
  { id: 'keyboard', category: 'desk' },
] as const;
type ProductId = (typeof PRODUCTS)[number]['id'];

  const dictionary = useIntlayer('variants-card');
const { object, variantLabel } = $derived($dictionary);
  let productId = $state<ProductId>('headphones');
  const selectedProduct = $derived(
    PRODUCTS.find((product) => product.id === productId) ?? PRODUCTS[0]
  );
  // Resolved when the whole `{ id, category }` object matches a file
  const product = useIntlayer('product', () => ({ variant: selectedProduct }));
  const formatCurrency = useCurrency();
</script>
<Panel title={object.title}>
      <p class="mb-3 text-sm text-neutral"><ContentNode node={object.description} /></p>
      <SegmentedControl label={variantLabel.value} value={productId} onChange={(value) => productId = value} options={PRODUCTS.map(({ id }) => ({ value: id, label: id }))} />
      <CodeBlock code={`useIntlayer('product', () => ({\n  variant: {\n    id: '${selectedProduct.id}',\n    category: '${selectedProduct.category}',\n  },\n}))`} class="mt-3 wrap-break-word whitespace-pre-wrap" />
      {#if $product}
        <div
          class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4"
        >
          <div>
            <div class="font-medium"><ContentNode node={$product.name} /></div>
            <div class="text-sm text-neutral"><ContentNode node={$product.pitch} /></div>
          </div>
          <div class="font-mono text-lg">
            {$formatCurrency($product.price.value, { currency: 'EUR' })}
          </div>
        </div>
      {/if}
    </Panel>
