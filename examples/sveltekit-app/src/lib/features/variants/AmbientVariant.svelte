<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import ToneMessage from './ToneMessage.svelte';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
const TONES = ['default', 'casual'] as const;
type Tone = (typeof TONES)[number];

  const dictionary = useIntlayer('variants-card');
const { ambient, variantLabel } = $derived($dictionary);
  
  let tone = $state<Tone>('default');

  

</script>
<Panel title={ambient.title}>
      <p class="mb-3 text-sm text-neutral"><ContentNode node={ambient.description} /></p>
      <SegmentedControl label={variantLabel.value} value={tone} onChange={(value) => tone = value} options={TONES.map((toneOption) => ({
          value: toneOption,
          label: toneOption,
        }))} />
      <CodeBlock code={`setIntlayerContext({ ...context, variant: '${tone}' })\nuseIntlayer('tone-message')`} class="mt-3 wrap-break-word whitespace-pre-wrap" />
 {#key tone}<ToneMessage {tone} />{/key}
 </Panel>