<script setup lang="ts">
/** Picks the `product` file whose whole `{ id, category }` variant matches. */
import { computed, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { useCurrency } from 'vue-intlayer/format';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl from '../../components/ui/SegmentedControl.vue';

const PRODUCTS = [
  { id: 'headphones', category: 'audio' },
  { id: 'watch', category: 'wearables' },
  { id: 'keyboard', category: 'desk' },
] as const;

type ProductId = (typeof PRODUCTS)[number]['id'];

const PRODUCT_OPTIONS = PRODUCTS.map(({ id }) => ({ value: id, label: id }));

const content = useIntlayer('variants-card');
const formatCurrency = useCurrency();
const productId = ref<ProductId>('headphones');
const selectedProduct = computed(
  () => PRODUCTS.find(({ id }) => id === productId.value) ?? PRODUCTS[0]
);
const product = useIntlayer('product', () => ({
  variant: selectedProduct.value,
}));
</script>

<template>
  <Panel :title="content.object.title">
    <p class="mb-3 text-sm text-neutral"><content.object.description /></p>
    <SegmentedControl
      v-model="productId"
      :label="content.variantLabel.value"
      :options="PRODUCT_OPTIONS"
    />
    <CodeBlock
      :code="`useIntlayer('product', () => ({\n  variant: {\n    id: '${selectedProduct.id}',\n    category: '${selectedProduct.category}',\n  },\n}))`"
      class="mt-3 wrap-break-word whitespace-pre-wrap"
    />
    <div
      v-if="product"
      class="mt-3 flex items-center justify-between gap-4 rounded-lg border border-border p-4"
    >
      <div>
        <div class="font-medium"><product.name /></div>
        <div class="text-sm text-neutral"><product.pitch /></div>
      </div>
      <div class="font-mono text-lg">
        {{ formatCurrency(Number(product.price), { currency: 'EUR' }) }}
      </div>
    </div>
  </Panel>
</template>
