import { type Handle, on } from 'remix/component';
import { cn } from './cn';

/** One choice of a {@link SegmentedControl}. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
};

type SegmentedControlProps<Value extends string> = {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  class?: string;
};

/**
 * A row of mutually exclusive toggle buttons. Rendered inside client entries,
 * which own the selected value.
 */
export const SegmentedControl =
  <Value extends string>(handle: Handle<SegmentedControlProps<Value>>) =>
  () => {
    const { label, options, value, onChange, class: className } = handle.props;

    return (
      <fieldset
        aria-label={label}
        class={cn(
          'inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1',
          className
        )}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            mix={on('click', () => onChange(option.value))}
            class={cn(
              'h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
              option.value === value
                ? 'bg-foreground/10 text-foreground'
                : 'text-neutral hover:text-foreground'
            )}
          >
            {option.label}
          </button>
        ))}
      </fieldset>
    );
  };
