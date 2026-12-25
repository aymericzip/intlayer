<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import { useDate } from 'svelte-intlayer/format';
import { cn } from '../../components/ui/cn';
import Panel from '../../components/ui/Panel.svelte';
import SetupSteps from '../../components/ui/SetupSteps.svelte';
import StatusDot from '../../components/ui/StatusDot.svelte';
const LIVE_CONFIG_SNIPPET = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},
liveContent: { enabled: true },`;
const LIVE_START_COMMAND = `bun run build
intlayer live 3001:4173 \\
  --with 'vite preview --port 4173 --strictPort'`;
const LIVE_STATE_URL = '/_intlayer/state';
import {onMount} from 'svelte';
 const content=useIntlayer('live-card');
 const liveDemo=useIntlayer('live-demo');
 const formatDate=useDate();
 let isBehindLiveProxy=$state(false);
 onMount(()=>{
 const controller = new AbortController();
 void fetch(LIVE_STATE_URL,{signal:controller.signal}).then((response)=>{
  isBehindLiveProxy=response.ok && Boolean(response.headers.get('content-type')?.includes('json'));
  // Only the headers matter: an unread body keeps the connection open
  void response.body?.cancel();
 }).catch(()=>{isBehindLiveProxy=false});
 return ()=>controller.abort();
 });
 let changeCount=$state(0);
 let lastChangeDate=$state<Date>();
 let previousValue:string|undefined;
 $effect(()=>{
  const value=JSON.stringify([$liveDemo.headline.value,$liveDemo.message.value]);
  if(previousValue!==undefined && previousValue!==value){
    changeCount++;
    lastChangeDate=new Date();
  }
  previousValue=value;
 });
 </script>
<div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-2 text-sm">
          <StatusDot isActive={isBehindLiveProxy} />
          <ContentNode node={isBehindLiveProxy ? $content.connected : $content.disconnected} />
        </div>
        {#key changeCount}<div class={cn(
                'rounded-xl border border-border bg-card p-6',
                changeCount > 0 && 'animate-flash'
              )}>
              <div class="text-xl font-medium"><ContentNode node={$liveDemo.headline} /></div>
              <p class="mt-2 text-sm text-neutral"><ContentNode node={$liveDemo.message} /></p>
            </div>{/key}
        <div class="text-xs text-neutral">
          <ContentNode node={$content.updates(changeCount)} />
          {#if lastChangeDate}{`, ${
                $content.lastUpdate({
                  time: $formatDate(lastChangeDate, { timeStyle: 'medium' }),
                }).value
              }`}{/if}
        </div>
      </div>

      <Panel title={$content.setup.title}>
        <SetupSteps steps={[
            {
              id: 'enable',
              label: $content.setup.enable,
              code: LIVE_CONFIG_SNIPPET,
              language: 'typescript',
            },
            {
              id: 'start',
              label: $content.setup.start,
              code: LIVE_START_COMMAND,
              language: 'shellscript',
            },
            { id: 'open', label: $content.setup.open },
          ]} />
      </Panel>
    </div>
