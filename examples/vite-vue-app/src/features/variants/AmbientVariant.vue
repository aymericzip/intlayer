<script setup lang="ts">
/** Sets the variant once for a subtree, read by every `useIntlayer` in it. */
import { ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl from '../../components/ui/SegmentedControl.vue';
import ToneMessage from './ToneMessage.vue';
import VariantScope from './VariantScope.vue';

const TONES = ['default', 'casual'] as const;

type Tone = (typeof TONES)[number];

const TONE_OPTIONS = TONES.map((toneOption) => ({
  value: toneOption,
  label: toneOption,
}));

const content = useIntlayer('variants-card');
const tone = ref<Tone>('default');
</script>

<template>
  <Panel :title="content.ambient.title">
    <p class="mb-3 text-sm text-neutral"><content.ambient.description /></p>
    <SegmentedControl
      v-model="tone"
      :label="content.variantLabel.value"
      :options="TONE_OPTIONS"
    />
    <CodeBlock
      :code="`app.use(intlayer, { variant: '${tone}' });\n\n// In any component\nuseIntlayer('tone-message');`"
      class="mt-3 wrap-break-word whitespace-pre-wrap"
    />
    <VariantScope :variant="tone">
      <ToneMessage />
    </VariantScope>
  </Panel>
</template>
