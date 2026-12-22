<script setup lang="ts">
/** Renders the same Markdown node in every mode. */
import { computed, type FunctionalComponent, h, ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import { MarkdownRenderer } from 'vue-intlayer/markdown';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import CodeEditor from '../../components/ui/CodeEditor.vue';
import Panel from '../../components/ui/Panel.vue';
import SegmentedControl, {
  type SegmentedOption,
} from '../../components/ui/SegmentedControl.vue';
import TabPanel from '../../components/ui/TabPanel.vue';
import MarkdownMetadata from './MarkdownMetadata.vue';

const RENDERING_MODES = ['auto', 'use', 'raw', 'renderer', 'metadata'] as const;

type RenderingMode = (typeof RENDERING_MODES)[number];

/** Code of each mode, shown above its output. */
const MODE_SNIPPETS: Record<RenderingMode, string> = {
  auto: '<component :is="content.article" />',
  use: '<component :is="content.article.use({ h2, blockquote })" />',
  raw: '{{ content.article.value }}',
  renderer: '<MarkdownRenderer :content="markdown" />',
  metadata: '<content.article.metadata.title />',
};

/**
 * The Markdown renderer gives a component its children in the default slot,
 * like any Vue component.
 */
const h2: FunctionalComponent = (_props, { slots }) =>
  h('h2', { class: 'mb-2 font-mono text-lg text-accent' }, slots.default?.());

const blockquote: FunctionalComponent = (_props, { slots }) =>
  h(
    'blockquote',
    { class: 'my-3 rounded-lg bg-foreground px-4 py-3 text-background' },
    slots.default?.()
  );

/**
 * `.value` of an `md()` / `html()` node: its source. The property exists on
 * the node, but the types of vue-intlayer do not declare it.
 */
const getNodeSource = (node: object): string =>
  'value' in node ? String(node.value) : '';

const content = useIntlayer('markdown-card');
const mode = ref<RenderingMode>('auto');
const markdown = ref(String(content.rendererSample));

// Rebuilt on a locale switch: the labels are the nodes of the new locale
const modeOptions = computed((): SegmentedOption<RenderingMode>[] =>
  RENDERING_MODES.map((renderingMode) => ({
    value: renderingMode,
    label: content.modes[renderingMode].label,
  }))
);
// One node per locale, not one per render: `.use()` returns a new component
const customizedArticle = computed(() =>
  content.article.use({ h2, blockquote })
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
        <component :is="content.article" v-if="renderingMode === 'auto'" />
        <component
          :is="customizedArticle"
          v-else-if="renderingMode === 'use'"
        />
        <CodeBlock
          v-else-if="renderingMode === 'raw'"
          :code="getNodeSource(content.article)"
          language="markdown"
          class="overflow-x-auto leading-relaxed whitespace-pre-wrap"
        />
        <div
          v-else-if="renderingMode === 'renderer'"
          class="grid gap-4 md:grid-cols-2"
        >
          <CodeEditor
            v-model="markdown"
            language="markdown"
            :label="content.modes.renderer.label.value"
          />
          <MarkdownRenderer :content="markdown" />
        </div>
        <MarkdownMetadata v-else />
      </Panel>
    </TabPanel>
  </div>
</template>
