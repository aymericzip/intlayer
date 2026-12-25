<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
 import {getLocalizedUrl} from 'intlayer';
 import {useLocale} from 'svelte-intlayer';
 import {useBrowserValue} from '../../components/ui/useBrowserValue';
import { useIntlayer } from 'svelte-intlayer';
import { useTracker } from 'svelte-intlayer/analytics';
import { useFlag } from 'svelte-intlayer/flags';
import { useFlags } from 'svelte-intlayer/flags';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import { getForcedFlagsUrl } from '../flags/forcedFlags';
const ARMS = ['default', 'urgent'] as const;

  const content = useIntlayer('experiments-card');
  // The `cta-copy` flag picks the variant: no selector here
  const cta = useIntlayer('experiment-cta');
  const arm = useFlag('cta-copy');
  const flagValues = useFlags();
  const {locale} = useLocale();
  const search = useBrowserValue(() => window.location.search, '');
  const location = $derived({ pathname: getLocalizedUrl('/', $locale), search: $search });
  const { track } = useTracker();
  let clickCount = $state(0);

  

</script>
<div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <div class="rounded-xl border border-border bg-card p-8">
          <span class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral">
            <ContentNode node={$content.yourArm({ arm: $arm })} />
          </span>
          <div class="mt-4 text-2xl font-medium"><ContentNode node={$cta.headline} /></div>
          <button type="button" onclick={() => {
              track('cta_click');
              (clickCount = clickCount + 1);
            }} class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]">
            <ContentNode node={$cta.label} />
          </button>
          <div class="mt-3 text-xs text-neutral">
            <ContentNode node={$content.clicks(clickCount)} /> ·{' '}
            <CodeBlock inline code="track('cta_click')" />
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-neutral"><ContentNode node={$content.forceArm} />:</span>
          {#each ARMS as armOption}<a data-sveltekit-reload href={getForcedFlagsUrl(
                { ...$flagValues, 'cta-copy': armOption },
                location
              )} class={cn(
                'rounded-lg border px-2.5 py-1 font-mono text-xs',
                armOption === $arm
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border text-neutral hover:text-foreground'
              )}>
              {armOption}
            </a>{/each}
        </div>
      </div>

      <Panel title={$content.howTitle}>
        <ol class="list-decimal space-y-3 ps-5 text-sm">
          {#each $content.how as step}<li><ContentNode node={step} /></li>{/each}
        </ol>
      </Panel>
    </div>
