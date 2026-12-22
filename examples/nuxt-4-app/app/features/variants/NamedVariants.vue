<script setup lang="ts">
/** Picks one of the files declaring the `hero` key by its variant name. */
import { ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl from '../../components/ui/SegmentedControl.vue';

const HERO_VARIANTS = ['default', 'promo', 'holiday'] as const;

type HeroVariant = (typeof HERO_VARIANTS)[number];

const HERO_STYLES: Record<HeroVariant, string> = {
  default: 'border-border bg-background',
  promo: 'border-accent/30 bg-accent/8',
  holiday: 'border-success/30 bg-success/8',
};

const HERO_OPTIONS = HERO_VARIANTS.map((heroVariant) => ({
  value: heroVariant,
  label: heroVariant,
}));

const content = useIntlayer('variants-card');
const variant = ref<HeroVariant>('default');
// The call-site selector picks one of the files declaring the `hero` key. A
// getter keeps it reactive.
const hero = useIntlayer('hero', () => ({ variant: variant.value }));
</script>

<template>
  <Panel :title="content.named.title">
    <p class="mb-3 text-sm text-neutral"><content.named.description /></p>
    <SegmentedControl
      v-model="variant"
      :label="content.variantLabel.value"
      :options="HERO_OPTIONS"
    />
    <CodeBlock
      :code="`useIntlayer('hero', () => ({\n  variant: '${variant}',\n}))`"
      class="mt-3 wrap-break-word whitespace-pre-wrap"
    />
    <div
      :class="[
        'mt-3 rounded-lg border p-5 transition-colors',
        HERO_STYLES[variant],
      ]"
    >
      <div class="font-mono text-xs text-neutral"><hero.eyebrow /></div>
      <div class="mt-1 text-lg font-medium"><hero.headline /></div>
      <button
        type="button"
        class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
      >
        <hero.cta />
      </button>
    </div>
  </Panel>
</template>
