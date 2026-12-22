<script lang="ts">
import { useIntlayer } from 'svelte-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
const HERO_VARIANTS = ['default', 'promo', 'holiday'] as const;
type HeroVariant = (typeof HERO_VARIANTS)[number];
const HERO_STYLES: Record<HeroVariant, string> = {
  default: 'border-border bg-background',
  promo: 'border-accent/30 bg-accent/8',
  holiday: 'border-success/30 bg-success/8',
};

  const dictionary = useIntlayer('variants-card');
const { named, variantLabel } = $derived($dictionary);
  let variant = $state<HeroVariant>('default');
  // The function runs in a rune-tracked scope: the content follows `variant`
  const hero = useIntlayer('hero', () => ({ variant }));
</script>
<Panel title={named.title}>
      <p class="mb-3 text-sm text-neutral">{named.description}</p>
      <SegmentedControl label={variantLabel.value} value={variant} onChange={(value) => variant = value} options={HERO_VARIANTS.map((heroVariant) => ({
          value: heroVariant,
          label: heroVariant,
        }))} />
      <CodeBlock code={`useIntlayer('hero', () => ({\n  variant: '${variant}',\n}))`} class="mt-3 wrap-break-word whitespace-pre-wrap" />
      <div class={`mt-3 rounded-lg border p-5 transition-colors ${HERO_STYLES[variant]}`}>
        <div class="font-mono text-xs text-neutral">{$hero.eyebrow}</div>
        <div class="mt-1 text-lg font-medium">{$hero.headline}</div>
        <button
          type="button"
          class="mt-3 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
        >
          {$hero.cta}
        </button>
      </div>
    </Panel>
