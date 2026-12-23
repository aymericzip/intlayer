<script setup lang="ts">
/** Renders the same HTML node in every mode. */
import { computed, type FunctionalComponent, h, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { HTMLRenderer } from 'vue-intlayer/html';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import CodeEditor from '../../components/ui/CodeEditor.vue';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl, {
  type SegmentedOption,
} from '../../components/ui/SegmentedControl.vue';
import TabPanel from '../../components/ui/TabPanel.vue';
import { Badge, PlanLink } from './htmlComponents';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '<component :is="content.notice" />',
  use: '<component :is="content.notice.use({ strong, Badge })" />',
  raw: '{{ content.notice.value }}',
  renderer:
    '<HTMLRenderer :content="html" :components="{ Badge, PlanLink }" />',
};

const SAMPLE_HTML =
  '<h3>Hello <Badge>beta</Badge></h3>\n<p>Edit this <strong>HTML</strong>.</p>\n<ul><li>One</li><li>Two</li></ul>';

/**
 * Components of this node only, in place of the ones of the tags. Like any
 * Vue component, each gets its children in the default slot.
 */
const highlightedStrong: FunctionalComponent = (_props, { slots }) =>
  h('strong', { class: 'rounded bg-warning/30 px-1' }, slots.default?.());

const outlinedBadge: FunctionalComponent = (_props, { slots }) =>
  h(
    'span',
    {
      class:
        'mx-0.5 rounded-md border border-border px-1.5 font-mono text-xs text-neutral',
    },
    slots.default?.()
  );

/**
 * `.value` of an `md()` / `html()` node: its source. The property exists on
 * the node, but the types of vue-intlayer do not declare it.
 */
const getNodeSource = (node: object): string =>
  'value' in node ? String(node.value) : '';

const content = useIntlayer('html-card');
const mode = ref<RenderingMode>('auto');
const htmlSource = ref(SAMPLE_HTML);

// Rebuilt on a locale switch: the labels are the nodes of the new locale
const modeOptions = computed((): SegmentedOption<RenderingMode>[] =>
  RENDERING_MODES.map((renderingMode) => ({
    value: renderingMode,
    label: content.modes[renderingMode].label,
  }))
);
// One node per locale, not one per render: `.use()` returns a new component
const customizedNotice = computed(() =>
  content.notice.use({ strong: highlightedStrong, Badge: outlinedBadge })
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <SegmentedControl
      v-model="mode"
      :label="content.modeLabel.value"
      :options="modeOptions"
    />
    <TabPanel
      v-for="renderingMode in RENDERING_MODES"
      :key="renderingMode"
      :is-active="renderingMode === mode"
      class="flex flex-col gap-4"
    >
      <p class="text-sm leading-relaxed text-neutral">
        <component :is="content.modes[renderingMode].description" />
      </p>
      <CodeBlock
        :code="MODE_SNIPPETS[renderingMode]"
        language="vue"
        class="overflow-x-auto rounded-xl border border-border bg-background px-4 py-3"
      />
      <Panel class="prose-content">
        <component :is="content.notice" v-if="renderingMode === 'auto'" />
        <component :is="customizedNotice" v-else-if="renderingMode === 'use'" />
        <CodeBlock
          v-else-if="renderingMode === 'raw'"
          :code="getNodeSource(content.notice)"
          language="html"
          class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
        />
        <div v-else class="grid gap-4 md:grid-cols-2">
          <CodeEditor
            v-model="htmlSource"
            language="html"
            :label="content.modes.renderer.label.value"
          />
          <HTMLRenderer
            :content="htmlSource"
            :components="{ Badge, PlanLink }"
          />
        </div>
      </Panel>
    </TabPanel>
  </div>
</template>
