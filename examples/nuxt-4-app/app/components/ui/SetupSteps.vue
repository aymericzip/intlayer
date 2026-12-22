<script setup lang="ts">
/** Numbered setup steps, each with its highlighted code. */
import CodeBlock from './CodeBlock.vue';
import type { CodeLanguage } from './highlighter';
import { type Label, LabelText } from './label';

/** One step of a setup: what to do, and the code or command it takes. */
export type SetupStep = {
  /** Stable key of the step, such as `install`. */
  id: string;
  label: Label;
  code?: string;
  language?: CodeLanguage;
};

defineProps<{ steps: readonly SetupStep[] }>();
</script>

<template>
  <ol class="flex flex-col gap-4">
    <li
      v-for="(step, stepIndex) in steps"
      :key="step.id"
      class="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 text-sm"
    >
      <span class="font-mono text-xs leading-5 text-neutral tabular-nums">
        {{ stepIndex + 1 }}
      </span>
      <div class="min-w-0">
        <p class="leading-5"><LabelText :label="step.label" /></p>
        <CodeBlock
          v-if="step.code"
          :code="step.code"
          :language="step.language"
          class="mt-2 overflow-x-auto rounded-lg border border-border bg-background px-3 py-2 leading-5"
        />
      </div>
    </li>
  </ol>
</template>
