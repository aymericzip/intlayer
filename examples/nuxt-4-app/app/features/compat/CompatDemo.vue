<script setup lang="ts">
/**
 * The same messages read through the @nuxtjs/i18n and vue-i18n APIs. The
 * adapters follow the Intlayer locale, so the language switch of the page
 * translates every tab.
 */
import { type Component, computed, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import type { Label } from '../../components/ui/label';
import Notice from '../../components/ui/Notice.vue';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl, {
  type SegmentedOption,
} from '../../components/ui/SegmentedControl.vue';
import TabPanel from '../../components/ui/TabPanel.vue';
import NuxtI18nDemo from './NuxtI18nDemo.vue';
import VueI18nDemo from './VueI18nDemo.vue';

const ADAPTERS = ['nuxtI18n', 'vueI18n'] as const;

type Adapter = (typeof ADAPTERS)[number];

type AdapterSetup = {
  /** Name of the original library, shown in the switch. */
  library: string;
  Demo: Component;
  /** Import of the original library, as written in an app. */
  importCode: string;
  /** Configuration of an app that keeps that import. */
  pluginCode: string;
};

const ADAPTER_SETUPS: Record<Adapter, AdapterSetup> = {
  nuxtI18n: {
    library: '@nuxtjs/i18n',
    Demo: NuxtI18nDemo,
    importCode: "import { useI18n, useLocalePath } from '#i18n';",
    pluginCode:
      "// nuxt.config.ts\nexport default defineNuxtConfig({\n  modules: ['@intlayer/nuxtjs-i18n'],\n});",
  },
  vueI18n: {
    library: 'vue-i18n',
    Demo: VueI18nDemo,
    importCode: "import { useI18n } from 'vue-i18n';",
    pluginCode:
      "// nuxt.config.ts, next to the @intlayer/nuxtjs-i18n module\nalias: { 'vue-i18n': '@intlayer/vue-i18n' }",
  },
};

const MESSAGES_FILE = 'compatDemoVueI18n.content.ts';

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

const content = useIntlayer('compat-card');
const adapter = ref<Adapter>('nuxtI18n');
const count = ref(0);

// Isolated: `@nuxtjs/i18n` would read `nuxtjs/i18n@` on Arabic and Hebrew pages
const adapterOptions: SegmentedOption<Adapter>[] = ADAPTERS.map(
  (adapterName) => ({
    value: adapterName,
    label: `\u2066${ADAPTER_SETUPS[adapterName].library}\u2069`,
  })
);

// Fields read by name, so the build can purge the unused ones
const descriptions = computed((): Record<Adapter, Label> => ({
  nuxtI18n: content.libraries.nuxtI18n,
  vueI18n: content.libraries.vueI18n,
}));
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <SegmentedControl
        v-model="adapter"
        :label="content.libraryLabel.value"
        :options="adapterOptions"
      />
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral"><content.counter.label /></span>
        <div
          class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1"
        >
          <button
            type="button"
            :aria-label="content.counter.decrement.value"
            :disabled="count === 0"
            :class="STEPPER_BUTTON_CLASS_NAME"
            @click="count = Math.max(0, count - 1)"
          >
            −
          </button>
          <output
            aria-live="polite"
            class="w-8 text-center font-mono tabular-nums"
          >
            {{ count }}
          </output>
          <button
            type="button"
            :aria-label="content.counter.increment.value"
            :class="STEPPER_BUTTON_CLASS_NAME"
            @click="count++"
          >
            +
          </button>
        </div>
      </div>
    </div>

    <TabPanel
      v-for="adapterName in ADAPTERS"
      :key="adapterName"
      :is-active="adapterName === adapter"
      class="flex flex-col gap-5"
    >
      <p class="text-sm leading-relaxed text-neutral">
        <component :is="descriptions[adapterName]" />
      </p>

      <component :is="ADAPTER_SETUPS[adapterName].Demo" :count="count" />

      <div class="grid gap-4">
        <Panel :title="content.importTitle">
          <CodeBlock
            :code="ADAPTER_SETUPS[adapterName].importCode"
            class="wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
        <Panel :title="content.pluginTitle">
          <CodeBlock
            :code="ADAPTER_SETUPS[adapterName].pluginCode"
            class="wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
      </div>

      <p class="text-sm leading-relaxed text-neutral">
        <code
          dir="ltr"
          class="rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.85em]"
          >{{ MESSAGES_FILE }}</code
        >
        · <content.messagesDescription />
      </p>
    </TabPanel>

    <Notice><content.directImportNote /></Notice>
  </div>
</template>
