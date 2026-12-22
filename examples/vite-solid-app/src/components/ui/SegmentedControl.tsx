import type { JSX } from '@solidjs/web';
import { cn } from './cn';

/** One choice of a {@link SegmentedControl}. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  label: JSX.Element;
};

type SegmentedControlProps<Value extends string> = {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  class?: string;
};

/** A row of mutually exclusive toggle buttons. */
export const SegmentedControl = <Value extends string>(
  props: SegmentedControlProps<Value>
) => (
  <fieldset
    aria-label={props.label}
    class={cn(
      'inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1',
      props.class
    )}
  >
    {props.options.map((option) => (
      <button
        type="button"
        aria-pressed={option.value === props.value ? 'true' : 'false'}
        onClick={() => props.onChange(option.value)}
        class={cn(
          'h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
          option.value === props.value
            ? 'bg-foreground/10 text-foreground'
            : 'text-neutral hover:text-foreground'
        )}
      >
        {option.label}
      </button>
    ))}
  </fieldset>
);
