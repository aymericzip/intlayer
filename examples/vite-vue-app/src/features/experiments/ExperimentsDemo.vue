<script setup lang="ts">
/** A call to action whose copy is A/B tested. */
import { ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { useTracker } from 'vue-intlayer/analytics';
import { useFlag, useFlags } from 'vue-intlayer/flags';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import { getForcedFlagsUrl } from '../flags/forcedFlags';
import { useHydratedLocation } from '../flags/useHydratedLocation';

const ARMS = ['default', 'urgent'] as const;

const content = useIntlayer('experiments-card');
// The `cta-copy` flag picks the variant: no selector here
const callToAction = useIntlayer('experiment-cta');
const arm = useFlag('cta-copy');
const flagValues = useFlags();
const location = useHydratedLocation();
const { track } = useTracker();
const clickCount = ref(0);

const trackClick = () => {
  track('cta_click');
  clickCount.value += 1;
};
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <div class="flex min-w-0 flex-col gap-4">
      <div class="rounded-xl border border-border bg-card p-8">
        <span
          class="rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-neutral"
        >
          <component :is="content.yourArm({ arm })" />
        </span>
        <div class="mt-4 text-2xl font-medium">
          <callToAction.headline />
        </div>
        <button
          type="button"
          class="mt-5 h-10 cursor-pointer rounded-full bg-foreground px-5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98]"
          @click="trackClick"
        >
          <callToAction.label />
        </button>
        <div class="mt-3 text-xs text-neutral">
          <component :is="content.clicks(clickCount)" /> ·
          <CodeBlock inline code="track('cta_click')" />
        </div>
      </div>
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral"><content.forceArm />:</span>
        <a
          v-for="armOption in ARMS"
          :key="armOption"
          :href="
            getForcedFlagsUrl(
              { ...flagValues, 'cta-copy': armOption },
              location
            )
          "
          :class="
            cn(
              'rounded-lg border px-2.5 py-1 font-mono text-xs',
              armOption === arm
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border text-neutral hover:text-foreground'
            )
          "
        >
          {{ armOption }}
        </a>
      </div>
    </div>

    <Panel :title="content.howTitle" class="min-w-0">
      <ol class="list-decimal space-y-3 ps-5 text-sm">
        <li v-for="step in content.how" :key="String(step)">
          <component :is="step" />
        </li>
      </ol>
    </Panel>
  </div>
</template>
