<script setup lang="ts">
import { computed } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { type FlagValueOf, useFlag, useFlags } from 'vue-intlayer/flags';

/**
 * Feature flags from a Vue SPA: `useFlag` returns a `Ref` of one typed flag,
 * `useFlags` of every flag. Both follow the changes of `intlayer live`.
 */
const ACCENT_COLORS = {
  indigo: '#646cff',
  emerald: '#10b981',
  amber: '#f59e0b',
} as const satisfies Record<FlagValueOf<'card-theme'>, string>;

const content = useIntlayer('feature-flags-demo');
const cardTheme = useFlag('card-theme'); // Ref<'indigo' | 'emerald' | 'amber'>
const isBenchmarkShown = useFlag('show-benchmark'); // Ref<boolean>
const flagValues = useFlags();
// `cta-copy` drives the variant of this dictionary: no selector needed
const cta = useIntlayer('feature-flags-cta');
const ctaCopy = useFlag('cta-copy'); // Ref<'default' | 'urgent'>

const accentColor = computed(() => ACCENT_COLORS[cardTheme.value]);
</script>

<template>
  <section
    data-testid="feature-flags-demo"
    :data-card-theme="cardTheme"
    class="feature-flags-demo"
    :style="{ borderColor: accentColor, background: `${accentColor}0d` }"
  >
    <h2 :style="{ color: accentColor }"><content.title /></h2>
    <p><content.description /></p>
    <p>
      <content.benchmarkShown v-if="isBenchmarkShown" />
      <content.benchmarkHidden v-else />
    </p>
    <h3><content.currentValues /></h3>
    <ul>
      <li v-for="(flagValue, flagKey) in flagValues" :key="flagKey">
        {{ flagKey }}: {{ JSON.stringify(flagValue) }}
      </li>
    </ul>
    <div data-testid="feature-flags-cta" :data-cta-copy="ctaCopy">
      <h3><cta.title /></h3>
      <button type="button"><cta.label /></button>
      <p><cta.description /></p>
    </div>
  </section>
</template>

<style scoped>
.feature-flags-demo {
  margin-top: 30px;
  padding: 20px;
  border: 2px solid;
  border-radius: 12px;
  text-align: left;
}
.feature-flags-demo h2 {
  margin-top: 0;
}
.feature-flags-demo ul {
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: monospace;
  font-size: 0.9em;
}
</style>
