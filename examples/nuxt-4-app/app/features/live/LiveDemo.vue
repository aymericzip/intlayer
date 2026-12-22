<script setup lang="ts">
/** Shows the `live-demo` dictionary and flashes when Studio updates it. */
import { useIntlayer } from 'vue-intlayer';
import { useDate } from 'vue-intlayer/format';
import { cn } from '../../components/ui/cn';
import Panel from '../../components/ui/Panel.vue';
import SetupSteps from '../../components/ui/SetupSteps.vue';
import StatusDot from '../../components/ui/StatusDot.vue';
import { useChangeCount } from './useChangeCount';
import { useIsBehindLiveProxy } from './useIsBehindLiveProxy';

/** What intlayer.config.ts needs for Live Content. */
const LIVE_CONFIG_SNIPPET = `auth: {
  clientId: process.env.INTLAYER_CLIENT_ID,
  clientSecret: process.env.INTLAYER_CLIENT_SECRET,
},
liveContent: { enabled: true },`;

/** The `start` script of package.json: the proxy on 3001, Nuxt on 4202. */
const LIVE_START_COMMAND = `bun run build
intlayer live 3001:4202 \\
  --with 'PORT=4202 node .output/server/index.mjs'`;

const content = useIntlayer('live-card');
const liveDemo = useIntlayer('live-demo');
const formatDate = useDate();
const isBehindLiveProxy = useIsBehindLiveProxy();
const { changeCount, lastChangeDate } = useChangeCount(
  () => `${String(liveDemo.headline)}${String(liveDemo.message)}`
);
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-2 text-sm">
        <StatusDot :is-active="isBehindLiveProxy" />
        <content.connected v-if="isBehindLiveProxy" />
        <content.disconnected v-else />
      </div>
      <!-- A new key replays the flash animation on every update -->
      <div
        :key="changeCount"
        :class="
          cn(
            'rounded-xl border border-border bg-card p-6',
            changeCount > 0 && 'animate-flash'
          )
        "
      >
        <div class="text-xl font-medium"><liveDemo.headline /></div>
        <p class="mt-2 text-sm text-neutral"><liveDemo.message /></p>
      </div>
      <div class="text-xs text-neutral">
        <component :is="content.updates(changeCount)" />
        <!-- `, last one at 14:32:05` once an update came in -->
        <template v-if="lastChangeDate"
          >,
          <component
            :is="
              content.lastUpdate({
                time: formatDate(lastChangeDate, { timeStyle: 'medium' }),
              })
            "
        /></template>
      </div>
    </div>

    <Panel :title="content.setup.title">
      <SetupSteps
        :steps="[
          {
            id: 'enable',
            label: content.setup.enable,
            code: LIVE_CONFIG_SNIPPET,
            language: 'typescript',
          },
          {
            id: 'start',
            label: content.setup.start,
            code: LIVE_START_COMMAND,
            language: 'shellscript',
          },
          { id: 'open', label: content.setup.open },
        ]"
      />
    </Panel>
  </div>
</template>
