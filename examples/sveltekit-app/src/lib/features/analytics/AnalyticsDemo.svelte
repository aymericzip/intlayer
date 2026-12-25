<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import { useTracker } from 'svelte-intlayer/analytics';
import { useDate } from 'svelte-intlayer/format';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Notice from '../../components/ui/Notice.svelte';
import Panel from '../../components/ui/Panel.svelte';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
type VisitEvent = {
  id: number;
  type: 'page_view' | 'goal';
  name: string;
  value?: number;
  date: Date;
};
const GOALS = [
  { name: 'signup' },
  { name: 'download' },
  { name: 'purchase', value: 49 },
] as const;
import { onMount, untrack } from 'svelte';
 const {locale}=useLocale();
 let events=$state<VisitEvent[]>([]);
 let sessionId=$state<string>();
 const addEvent=(event:Omit<VisitEvent,'id'|'date'>)=>{
  events=[{ ...event,id:events.length,date:new Date()},...events];
 };
  $effect(() => {
    const name = $locale;
    untrack(() => addEvent({ type: 'page_view', name }));
  });
 onMount(()=>{
  if(isAnalyticsEnabled)void import('@intlayer/analytics').then(({getSessionId})=>{sessionId=getSessionId()});
 });
 const content = useIntlayer('analytics-card');
  const { track } = useTracker();
  const formatDate = useDate();
  
  
  const enabled = useBrowserValue(() => isAnalyticsEnabled, false);

  const goalLabels = $derived({
    signup: $content.goals.signup,
    download: $content.goals.download,
    purchase: $content.goals.purchase,
  });

  

</script>
<div class="flex flex-col gap-4">
      <Notice tone={$enabled ? 'success' : 'warning'}>
        <ContentNode node={$enabled ? $content.enabled : $content.disabled} />
        {#if sessionId}<span class="mt-1 block font-mono text-xs">
            <ContentNode node={$content.sessionId} />: {sessionId}
          </span>{/if}
      </Notice>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="flex flex-col gap-4">
          <Panel title={$content.goalsTitle}>
            <div class="flex flex-wrap gap-2">
              {#each GOALS as goal}<button type="button" onclick={() => {
                    const value = 'value' in goal ? goal.value : undefined;

                    track(goal.name, { value });
                    addEvent({ type: 'goal', name: goal.name, value });
                  }} class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover">
                  {goalLabels[goal.name]}
                </button>{/each}
            </div>
            <CodeBlock code={
                "const { track } = useTracker();\ntrack('purchase', { value: 49 });"
              } class="mt-3" />
          </Panel>
        </div>

        <Panel title={$content.logTitle}>
          <ol class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs">
            {#each events as event}<li class="flex gap-3">
                <span class="text-neutral">
                  {$formatDate(event.date, { timeStyle: 'medium' })}
                </span>
                <span class={
                    event.type === 'goal' ? 'text-accent' : 'text-foreground'
                  }>
                  {event.type}
                </span>
                <span>
                  {event.name}
                  {#if event.value !== undefined}{` (${event.value})`}{/if}
                </span>
              </li>{/each}
          </ol>
        </Panel>
      </div>
    </div>
