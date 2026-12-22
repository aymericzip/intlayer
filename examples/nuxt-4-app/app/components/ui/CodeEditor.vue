<script setup lang="ts">
/**
 * A textarea over its Shiki highlight, bound with `v-model`: the textarea
 * text is transparent, so only its caret and selection show above the
 * coloured code.
 */
import CodeBlock from './CodeBlock.vue';
import type { CodeLanguage } from './highlighter';

defineProps<{
  language: CodeLanguage;
  /** Accessible name of the textarea. */
  label: string;
}>();

const code = defineModel<string>({ required: true });

/** Shared by both layers, so the caret sits exactly on the highlighted text. */
const LAYER_CLASS_NAME =
  'col-start-1 row-start-1 m-0 p-3 font-mono text-xs leading-5 whitespace-pre-wrap wrap-break-word';
</script>

<template>
  <div
    class="grid min-h-40 rounded-lg border border-border bg-background transition-colors focus-within:border-accent"
  >
    <CodeBlock
      aria-hidden
      :code="code"
      :language="language"
      :has-hanging-indent="false"
      :class="[LAYER_CLASS_NAME, 'pointer-events-none']"
    />
    <textarea
      v-model="code"
      dir="ltr"
      :aria-label="label"
      spellcheck="false"
      :class="[
        LAYER_CLASS_NAME,
        'resize-none overflow-hidden bg-transparent text-transparent caret-foreground outline-none selection:bg-accent/25',
      ]"
    />
  </div>
</template>
