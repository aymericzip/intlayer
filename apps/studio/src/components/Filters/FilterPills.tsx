import { Button } from '@intlayer/design-system/button';
import type { ReactNode } from 'react';

type FilterPillsProps<TValue extends string> = {
  options: { value: TValue; label: ReactNode & { value: string } }[];
  selected: TValue;
  onSelect: (value: TValue) => void;
};

/** Row of pills filtering a list on one value. */
export const FilterPills = <TValue extends string>({
  options,
  selected,
  onSelect,
}: FilterPillsProps<TValue>) => (
  <div className="flex flex-wrap gap-2">
    {options.map(({ value, label }) => (
      <Button
        key={value}
        label={label.value}
        variant="outline"
        color="text"
        size="sm"
        roundedSize="full"
        isActive={value === selected}
        className="aria-[current=page]:bg-current/15"
        onClick={() => onSelect(value)}
      >
        {label}
      </Button>
    ))}
  </div>
);
