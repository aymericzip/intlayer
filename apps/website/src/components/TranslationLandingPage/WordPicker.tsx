import { cn } from '@intlayer/design-system/utils';
import type { ReactNode } from 'react';

export type WordChoice<Value extends string> = {
  value: Value;
  label: ReactNode;
  /** Language of the label, when it is not the one of the page. */
  locale?: string;
};

type WordPickerProps<Value extends string> = {
  /** Name of the group, for screen readers. */
  label: string;
  choices: readonly WordChoice<Value>[];
  selected: readonly Value[];
  onSelect: (value: Value) => void;
  className?: string;
  wordClassName?: string;
};

/** Words standing for the options of a demo: the chosen ones are solid. */
export const WordPicker = <Value extends string>({
  label,
  choices,
  selected,
  onSelect,
  className,
  wordClassName,
}: WordPickerProps<Value>) => (
  <div
    role="group"
    aria-label={label}
    className={cn('flex flex-wrap items-baseline gap-x-5 gap-y-1', className)}
  >
    {choices.map(({ value, label: word, locale }) => {
      const isSelected = selected.includes(value);

      return (
        <button
          key={value}
          type="button"
          lang={locale}
          aria-pressed={isSelected}
          onClick={() => onSelect(value)}
          className={cn(
            'cursor-pointer rounded-sm py-1 underline-offset-8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text',
            isSelected
              ? 'text-foreground underline decoration-1'
              : 'text-muted-foreground hover:text-foreground',
            wordClassName
          )}
        >
          {word}
        </button>
      );
    })}
  </div>
);
