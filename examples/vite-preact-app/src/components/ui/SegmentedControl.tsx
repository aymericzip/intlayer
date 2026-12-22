import type { ComponentChildren } from 'preact';
import { cn } from './cn';

/** One choice of a {@link SegmentedControl}. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  label: ComponentChildren;
};

type SegmentedControlProps<Value extends string> = {
  /** Accessible name of the group. */
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  className?: string;
};

/** A row of mutually exclusive toggle buttons. */
export const SegmentedControl = <Value extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<Value>) => (
  <fieldset
    aria-label={label}
    className={cn(
      'inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1',
      className
    )}
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={cn(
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
