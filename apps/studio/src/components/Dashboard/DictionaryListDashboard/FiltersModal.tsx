import { useGetTags } from '@intlayer/design-system/api';
import { SearchInput } from '@intlayer/design-system/input';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DictionaryLocationBadge } from '#components/Dashboard/DictionaryLocation/DictionaryLocationBadge';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Filters/FilterChoiceList';
import { FilterDialog } from '#components/Filters/FilterDialog';
import { FilterSection } from '#components/Filters/FilterSection';
import {
  countDictionaryFilters,
  type DictionaryFilterParams,
  EMPTY_DICTIONARY_FILTER_PARAMS,
  parseDictionaryFilters,
  serializeLocations,
} from './dictionaryFilters';
import {
  DICTIONARY_FILTER_TYPES,
  type DictionaryListKind,
} from './dictionaryFilterType';

type FiltersModalProps = {
  isOpen: boolean;
  onClose: () => void;
  params: DictionaryFilterParams;
  setParams: (updates: Partial<DictionaryFilterParams>) => void;
  fixedTag?: string;
  /** Plain dictionary list: collections and variants are hidden, so no Type filter. */
  kind?: DictionaryListKind;
};

/** Filters of a dictionary list: location, tags and kind. */
export const FiltersModal: FC<FiltersModalProps> = ({
  isOpen,
  onClose,
  params,
  setParams,
  fixedTag,
  kind,
}) => {
  const { tableHeaders, filterLabels, qualifierTypes } =
    useIntlayer('dictionary-list');
  const [tagSearch, setTagSearch] = useState('');
  const { data: tagsData, isLoading: isLoadingTags } = useGetTags({
    pageSize: 100,
    includeDictionaryTags: 'true',
  });

  const selection = parseDictionaryFilters(params, { fixedTag, kind });
  const normalizedTagSearch = tagSearch.toLowerCase();
  const tagChoices = (tagsData?.data ?? [])
    .filter(({ key, name }) =>
      [key, name ?? ''].some((text) =>
        text.toLowerCase().includes(normalizedTagSearch)
      )
    )
    .map(({ key, name }) => ({ value: key, label: name || key }));

  const handleClearAll = () => {
    setParams(EMPTY_DICTIONARY_FILTER_PARAMS);
    setTagSearch('');
  };

  return (
    <FilterDialog
      isOpen={isOpen}
      onClose={onClose}
      onClear={
        countDictionaryFilters(selection) > 0 ? handleClearAll : undefined
      }
    >
      <FilterSection title={tableHeaders.location}>
        <FilterChoiceList
          name="filter-location"
          choices={(['remote', 'local'] as const).map((value) => ({
            value,
            label: <DictionaryLocationBadge location={value} />,
          }))}
          selected={selection.locations}
          onToggle={(location) =>
            setParams({
              location: serializeLocations(
                toggleFilterValue(selection.locations, location)
              ),
            })
          }
        />
      </FilterSection>

      {!fixedTag && (
        <FilterSection title={tableHeaders.tags}>
          <SearchInput
            placeholder={filterLabels.searchTagsPlaceholder.value}
            value={tagSearch}
            onChange={(event) => setTagSearch(event.target.value)}
            shortcutEnabled={false}
          />
          <FilterChoiceList
            name="filter-tag"
            choices={tagChoices}
            selected={selection.tags}
            isLoading={isLoadingTags}
            emptyMessage={filterLabels.noTagsFound}
            onToggle={(tagKey) =>
              setParams({
                tags: toggleFilterValue(selection.tags, tagKey).join(','),
              })
            }
          />
        </FilterSection>
      )}

      {kind !== 'dictionary' && (
        <FilterSection title={tableHeaders.type}>
          <FilterChoiceList
            name="filter-type"
            choices={DICTIONARY_FILTER_TYPES.filter(
              (value) => !kind || value !== 'standard'
            ).map((value) => ({ value, label: qualifierTypes[value] }))}
            selected={selection.types}
            onToggle={(type) =>
              setParams({
                type: toggleFilterValue(selection.types, type).join(','),
              })
            }
          />
        </FilterSection>
      )}
    </FilterDialog>
  );
};
