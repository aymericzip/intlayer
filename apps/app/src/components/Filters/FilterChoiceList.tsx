import { Container } from '@intlayer/design-system/container';
import { Checkbox } from '@intlayer/design-system/input';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import type { ReactNode } from 'react';
import { Skeleton } from '#components/Skeleton';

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
  /** Shows placeholders while the choices load. */
  isLoading?: boolean;
  /** Shown when there is no choice. */
  emptyMessage?: ReactNode;
};

/** Placeholder rows shown while the choices load. */
const LOADING_ROW_COUNT = 5;

/** Choices of a filter, as checkboxes. */
export const FilterChoiceList = <TValue extends string>({
  name,
  choices,
  selected,
  onToggle,
  isLoading = false,
  emptyMessage,
}: FilterChoiceListProps<TValue>) => (
  <Container
    background="none"
    border
    borderColor="card"
    roundedSize="xl"
    className="overflow-hidden"
  >
    <ScrollFade className="flex max-h-40 flex-col gap-4 px-4 py-3">
      {isLoading &&
        Array.from({ length: LOADING_ROW_COUNT }, (_, index) => (
          <div key={index} className="flex items-center gap-2">
            <Skeleton className="size-4 rounded" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      {!isLoading && choices.length === 0 && emptyMessage && (
        <span className="py-2 text-center text-sm text-neutral">
          {emptyMessage}
        </span>
      )}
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
    </ScrollFade>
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
