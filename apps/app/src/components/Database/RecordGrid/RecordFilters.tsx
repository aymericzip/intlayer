import { Input } from '@intlayer/design-system/input';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Filters/FilterChoiceList';
import { FilterSection } from '#components/Filters/FilterSection';
import { ReferencePicker } from '../ReferencePicker';
import type {
  FieldFilterDescriptor,
  FieldFilterValue,
  FilterState,
} from '../utils/fieldFilters';

type RecordFiltersProps = {
  descriptors: FieldFilterDescriptor[];
  locale: Locale;
  state: FilterState;
  onChange: (state: FilterState) => void;
};

type FilterControlProps = {
  descriptor: FieldFilterDescriptor;
  /** Locale of the names shown by reference searches. */
  locale: Locale;
  value: FieldFilterValue;
  onChange: (value: FieldFilterValue) => void;
};

/** Control of one filter, generated from the kind of its field (UI-22). */
const FilterControl: FC<FilterControlProps> = ({
  descriptor,
  locale,
  value,
  onChange,
}) => {
  const { filters } = useIntlayer('database-records');
  const label = formatFieldLabel(descriptor.path);

  switch (descriptor.type) {
    case 'text':
      return (
        <Input
          aria-label={label}
          placeholder={filters.containsPlaceholder.value}
          value={value.contains ?? ''}
          onChange={(event) => onChange({ contains: event.target.value })}
        />
      );
    case 'number':
    case 'date': {
      const inputType = descriptor.type === 'date' ? 'date' : 'number';

      return (
        <div className="flex gap-2">
          <Input
            type={inputType}
            aria-label={`${label} ${filters.minimum.value}`}
            placeholder={filters.minimum.value}
            value={value.min ?? ''}
            onChange={(event) =>
              onChange({ ...value, min: event.target.value })
            }
          />
          <Input
            type={inputType}
            aria-label={`${label} ${filters.maximum.value}`}
            placeholder={filters.maximum.value}
            value={value.max ?? ''}
            onChange={(event) =>
              onChange({ ...value, max: event.target.value })
            }
          />
        </div>
      );
    }
    case 'enum':
      return (
        <FilterChoiceList
          name={`filter-${descriptor.path}`}
          choices={descriptor.options.map((option) => ({
            value: option,
            label: <span dir="ltr">{option}</span>,
          }))}
          selected={value.values ?? []}
          onToggle={(option) =>
            onChange({ values: toggleFilterValue(value.values ?? [], option) })
          }
        />
      );
    case 'boolean':
      return (
        <FilterChoiceList
          name={`filter-${descriptor.path}`}
          choices={[
            { value: 'true', label: filters.yes },
            { value: 'false', label: filters.no },
          ]}
          selected={value.equals ? [value.equals] : []}
          onToggle={(option) =>
            // A single choice filters; none or both accept every record
            onChange({
              equals:
                value.equals === option
                  ? undefined
                  : (option as 'true' | 'false'),
            })
          }
        />
      );
    case 'reference':
      return (
        <ReferencePicker
          table={descriptor.table}
          label={label}
          locale={locale}
          value={value.referenceId}
          onChange={(referenceId) => onChange({ referenceId })}
        />
      );
  }
};

/** Sections of the filter modal, one per filterable field (UI-22). */
export const RecordFilters: FC<RecordFiltersProps> = ({
  descriptors,
  locale,
  state,
  onChange,
}) =>
  descriptors.map((descriptor) => (
    <FilterSection
      key={descriptor.path}
      title={<span dir="ltr">{formatFieldLabel(descriptor.path)}</span>}
    >
      <FilterControl
        descriptor={descriptor}
        locale={locale}
        value={state[descriptor.path] ?? {}}
        onChange={(value) => onChange({ ...state, [descriptor.path]: value })}
      />
    </FilterSection>
  ));
