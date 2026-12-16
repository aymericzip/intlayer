import { Container } from '@intlayer/design-system/container';
import { Checkbox } from '@intlayer/design-system/input';
import type { ReactNode } from 'react';

/** One choice of a filter. */
export type FilterChoice<TValue extends string> = {
  value: TValue;
  label: ReactNode;
};

type FilterChoiceListProps<TValue extends string> = {
  /** Prefix of the checkbox ids, unique on the page. */
  name: string;
  choices: FilterChoice<TValue>[];
  selected: TValue[];
  onToggle: (value: TValue) => void;
};

/**
 * Choices of a filter, as checkboxes in the style of the dictionary filters.
 */
export const FilterChoiceList = <TValue extends string>({
  name,
  choices,
  selected,
  onToggle,
}: FilterChoiceListProps<TValue>) => (
  <Container
    background="none"
    border
    borderColor="card"
    roundedSize="xl"
    padding="md"
    className="flex max-h-40 flex-col gap-4 overflow-y-auto"
  >
    {choices.map((choice) => (
      <Checkbox
        key={choice.value}
        id={`${name}-${choice.value}`}
        name={`${name}-${choice.value}`}
        size="sm"
        color="text"
        checked={selected.includes(choice.value)}
        onChange={() => onToggle(choice.value)}
        label={choice.label}
        labelClassName="font-normal px-2 py-1"
      />
    ))}
  </Container>
);

/**
 * Adds a value to a selection, or removes it when already selected.
 *
 * @param selection - Selected values.
 * @param value - Value toggled.
 */
export const toggleFilterValue = <TValue,>(
  selection: TValue[],
  value: TValue
): TValue[] =>
  selection.includes(value)
    ? selection.filter((selected) => selected !== value)
    : [...selection, value];
