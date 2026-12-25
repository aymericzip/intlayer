<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
 import {getLocalizedUrl} from 'intlayer';
 import {useLocale} from 'svelte-intlayer';
 import {useBrowserValue} from '../../components/ui/useBrowserValue';
import { useIntlayer } from 'svelte-intlayer';
import { type FlagRegistryValues } from 'svelte-intlayer/flags';
import { type FlagValueOf } from 'svelte-intlayer/flags';
import { useFlag } from 'svelte-intlayer/flags';
import { useFlags } from 'svelte-intlayer/flags';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Panel from '../../components/ui/Panel.svelte';
import { getForcedFlagsUrl } from './forcedFlags';
import { resetForcedFlags } from './forcedFlags';
const FLAG_OPTIONS: {
  [Key in keyof FlagRegistryValues]: readonly FlagRegistryValues[Key][];
} = {
  'new-checkout': [false, true],
  'card-accent': ['framework', 'emerald', 'amber'],
  'cta-copy': ['default', 'urgent'],
};
const ACCENT_CLASS_NAMES: Record<FlagValueOf<'card-accent'>, string> = {
  framework: 'border-accent/50 bg-accent/10 text-accent',
  emerald: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-400',
  amber: 'border-amber-400/50 bg-amber-400/10 text-amber-400',
};

  const dictionary = useIntlayer('flags-card');
const { checkout, valuesTitle, forceDescription, reset } = $derived($dictionary);
  const {locale} = useLocale();
  const search = useBrowserValue(() => window.location.search, '');
  const location = $derived({ pathname: getLocalizedUrl('/', $locale), search: $search });
  const isNewCheckout = useFlag('new-checkout'); // Store of boolean
  const cardAccent = useFlag('card-accent'); // Store of 'framework' | 'emerald' | 'amber'
  const flagValues = useFlags();

  

</script>
<div class="grid gap-4 lg:grid-cols-2">
      <div class={cn(
          'flex flex-col justify-between gap-6 rounded-xl border p-6',
          ACCENT_CLASS_NAMES[$cardAccent]
        )}>
        <div>
          <CodeBlock code={`const checkout = useFlag('new-checkout') // ${$isNewCheckout}\nconst accent = useFlag('card-accent')  // '${$cardAccent}'`} class="mb-3 wrap-break-word whitespace-pre-wrap" />
          <div class="text-lg font-medium text-foreground">
            <ContentNode node={$isNewCheckout ? checkout.newTitle : checkout.classicTitle} />
          </div>
          <p class="mt-1 text-sm text-neutral">
            <ContentNode node={$isNewCheckout
              ? checkout.newDescription
              : checkout.classicDescription} />
          </p>
        </div>
        <button type="button" class="self-start rounded-lg bg-current px-4 py-2 text-sm font-medium">
          <span class="text-background"><ContentNode node={checkout.pay} /></span>
        </button>
      </div>

      <Panel title={valuesTitle}>
        <p class="mb-3 text-sm text-neutral"><ContentNode node={forceDescription} /></p>
        <dl class="space-y-3">
          {#each Object.entries(FLAG_OPTIONS) as [flagKey, options]}<div class="flex flex-wrap items-center gap-2">
              <dt class="w-32 font-mono text-xs">{flagKey}</dt>
              <dd class="flex flex-wrap gap-1.5">
                {#each options as option}<a data-sveltekit-reload href={getForcedFlagsUrl(
                      { ...$flagValues, [flagKey]: option },
                      location
                    )} class={cn(
                      'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                      $flagValues[flagKey as keyof FlagRegistryValues] ===
                        option
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border text-neutral hover:text-foreground'
                    )}>
                    {String(option)}
                  </a>{/each}
              </dd>
            </div>{/each}
        </dl>
        <button type="button" onclick={resetForcedFlags} class="mt-4 cursor-pointer text-xs text-neutral underline underline-offset-2 hover:text-foreground">
          <ContentNode node={reset} />
        </button>
      </Panel>
    </div>
