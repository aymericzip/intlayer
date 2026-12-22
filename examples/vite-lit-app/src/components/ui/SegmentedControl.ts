import { html, type TemplateResult } from 'lit';
import { cn } from './cn';

/** One choice of a {@link segmentedControl}. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  label: unknown;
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
export const segmentedControl = <Value extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<Value>): TemplateResult =>
  html`<fieldset
    aria-label=${label}
    class=${cn(
      'inline-flex flex-wrap gap-1 rounded-lg border border-border bg-background p-1',
      className
    )}
  >
    ${options.map(
      (option) =>
        html`<button
          type="button"
          aria-pressed=${option.value === value ? 'true' : 'false'}
          @click=${() => onChange(option.value)}
          class=${cn(
            'h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
            option.value === value
              ? 'bg-foreground/10 text-foreground'
              : 'text-neutral hover:text-foreground'
          )}
        >
          ${option.label}
        </button>`
    )}
  </fieldset>`;
