<script setup lang="ts">
/** Automatic events, goals tracked with `useTracker`, and the visit log. */
import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import { onMounted, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { useTracker } from 'vue-intlayer/analytics';
import { useDate } from 'vue-intlayer/format';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Notice from '../../components/ui/Notice.vue';
import Panel from '../../components/ui/Panel.vue';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { useVisitEvents } from './useVisitEvents';

type Goal = { name: 'signup' | 'download' | 'purchase'; value?: number };

const GOALS: readonly Goal[] = [
  { name: 'signup' },
  { name: 'download' },
  { name: 'purchase', value: 49 },
];

const content = useIntlayer('analytics-card');
const { track } = useTracker();
const formatDate = useDate();
const { events, addEvent } = useVisitEvents();
/** Session id of the analytics client, loaded with the client chunk. */
const sessionId = ref<string>();
/** Analytics never records in the pre-rendered HTML: hydration shows the same. */
const isRecording = useBrowserValue(() => isAnalyticsEnabled, false);

onMounted(async () => {
  if (!isAnalyticsEnabled) return;

  const { getSessionId } = await import('@intlayer/analytics');
  sessionId.value = getSessionId();
});

const trackGoal = ({ name, value }: Goal) => {
  track(name, { value });
  addEvent({ type: 'goal', name, value });
};
</script>

<template>
  <div class="flex flex-col gap-4">
    <Notice :tone="isRecording ? 'success' : 'warning'">
      <content.enabled v-if="isRecording" />
      <content.disabled v-else />
      <span v-if="sessionId" class="mt-1 block font-mono text-xs">
        <content.sessionId />: {{ sessionId }}
      </span>
    </Notice>

    <div class="grid gap-4 lg:grid-cols-2">
      <div class="flex min-w-0 flex-col gap-4">
        <Panel :title="content.goalsTitle">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="goal in GOALS"
              :key="goal.name"
              type="button"
              class="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-card-hover"
              @click="trackGoal(goal)"
            >
              <component :is="content.goals[goal.name]" />
            </button>
          </div>
          <CodeBlock
            :code="`const { track } = useTracker();\ntrack('purchase', { value: 49 });`"
            class="mt-3 wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
      </div>

      <Panel :title="content.logTitle" class="min-w-0">
        <ol class="max-h-72 space-y-1.5 overflow-y-auto font-mono text-xs">
          <li v-for="event in events" :key="event.id" class="flex gap-3">
            <span class="text-neutral">
              {{ formatDate(event.date, { timeStyle: 'medium' }) }}
            </span>
            <span
              :class="event.type === 'goal' ? 'text-accent' : 'text-foreground'"
            >
              {{ event.type }}
            </span>
            <span>
              {{ event.name
              }}{{ event.value === undefined ? '' : ` (${event.value})` }}
            </span>
          </li>
        </ol>
      </Panel>
    </div>
  </div>
</template>
