<script setup lang="ts">
/** Tabs of source files with a copy button. Every file stays in the HTML. */
import { computed, ref } from 'vue';
import CodeBlock from './CodeBlock.vue';
import { getLanguageFromFileName } from './codeLines';
import Icon from './Icon.vue';
import type { SourceFile } from './sourceFile';
import TabPanel from './TabPanel.vue';

const props = defineProps<{ sources: readonly SourceFile[] }>();

const COPY_FEEDBACK_DURATION = 1500;

const activeName = ref(props.sources[0]?.name);
const isCopied = ref(false);
const activeSource = computed(
  () =>
    props.sources.find((source) => source.name === activeName.value) ??
    props.sources[0]
);

const copyActiveSource = async () => {
  if (!activeSource.value) return;

  await navigator.clipboard.writeText(activeSource.value.code);
  isCopied.value = true;
  setTimeout(() => {
    isCopied.value = false;
  }, COPY_FEEDBACK_DURATION);
};
</script>

<template>
  <div
    v-if="activeSource"
    class="overflow-hidden rounded-xl border border-border bg-card"
  >
    <div
      class="flex items-center gap-1 overflow-x-auto border-b border-border p-1.5"
    >
      <button
        v-for="source in sources"
        :key="source.name"
        type="button"
        :class="[
          'h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-mono text-xs transition-colors',
          source.name === activeSource.name
            ? 'bg-foreground/10 text-foreground'
            : 'text-neutral hover:text-foreground',
        ]"
        @click="activeName = source.name"
      >
        {{ source.name }}
      </button>
      <button
        type="button"
        aria-label="Copy"
        class="ms-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-neutral transition-colors hover:text-foreground"
        @click="copyActiveSource"
      >
        <Icon :name="isCopied ? 'CheckIcon' : 'CopyIcon'" />
      </button>
    </div>
    <TabPanel
      v-for="source in sources"
      :key="source.name"
      :is-active="source === activeSource"
    >
      <CodeBlock
        :code="source.code.trimEnd()"
        :language="getLanguageFromFileName(source.name)"
        :has-hanging-indent="false"
        class="max-h-128 overflow-auto p-4 leading-5"
      />
    </TabPanel>
  </div>
</template>
