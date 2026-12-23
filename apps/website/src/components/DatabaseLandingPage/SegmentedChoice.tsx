import { TabSelector } from '@intlayer/design-system/tab-selector';
import type { ReactNode } from 'react';

type SegmentedChoiceProps<Value extends string | number> = {
  /** Name of the group, for screen readers. */
  label: string;
  choices: readonly { value: Value; content: ReactNode }[];
  value: Value;
  onChange: (value: Value) => void;
};

/** Compact tabs of the design system, to pick one value. */
export const SegmentedChoice = <Value extends string | number>({
  label,
  choices,
  value,
  onChange,
}: SegmentedChoiceProps<Value>) => (
  <TabSelector
    aria-label={label}
    selectedChoice={String(value)}
    onTabClick={(key) => {
      const choice = choices.find((entry) => String(entry.value) === key);
      if (choice) onChange(choice.value);
    }}
    hoverable
    className="size-fit gap-0.5"
    tabs={choices.map((choice) => (
      <button
        key={String(choice.value)}
        type="button"
        className="h-8 min-w-9 cursor-pointer rounded-lg px-2.5 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-text/60 aria-selected:font-medium aria-selected:text-foreground"
      >
        {choice.content}
      </button>
    ))}
  />
);
