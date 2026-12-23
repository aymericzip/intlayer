<script setup lang="ts" generic="Value extends string">
/**
 * A row of mutually exclusive toggle buttons, bound with `v-model`. `class`
 * falls through to the group.
 */
import { type Label, LabelText } from './label';

/** One choice of the control. */
export type SegmentedOption<OptionValue extends string> = {
  value: OptionValue;
  label: Label;
};

defineProps<{
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<Value>[];
}>();

const selectedValue = defineModel<Value>({ required: true });
</script>

<template>
  <fieldset
    :aria-label="label"
    class="inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="option.value === selectedValue"
      :class="[
        'h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
        option.value === selectedValue
          ? 'bg-foreground/10 text-foreground'
          : 'text-neutral hover:text-foreground',
      ]"
      @click="selectedValue = option.value"
    >
      <LabelText :label="option.label" />
    </button>
  </fieldset>
</template>
