import { useGetTags } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Skeleton } from '#components/Skeleton';
import {
  DICTIONARY_FILTER_TYPES,
  type DictionaryListKind,
  type DictionaryFilterType,
} from './dictionaryFilterType';

type TagAPI = {
  key: string;
  name?: string;
};

type FiltersModalProps = {
  isOpen: boolean;
  onClose: () => void;
  params: any;
  setParam: (key: any, value: any) => void;
  setParams: (updates: any) => void;
  fixedTag?: string;
  /** Plain dictionary list: collections and variants are hidden, so no Type filter. */
  kind?: DictionaryListKind;
};

const QUALIFIER_TYPE_KEYS = DICTIONARY_FILTER_TYPES;
type QualifierTypeKey = DictionaryFilterType;

export const FiltersModal: FC<FiltersModalProps> = ({
  isOpen,
  onClose,
  params,
  setParam,
  setParams,
  fixedTag,
  kind,
}) => {
  const { locationOptions, tableHeaders, filterLabels, qualifierTypes } =
    useIntlayer('dictionary-list');
  const [tagSearch, setTagSearch] = useState('');
  const { data: tagsData, isLoading: isLoadingTags } = useGetTags({
    pageSize: 100,
  });

  const allTags = (tagsData?.data ?? []) as TagAPI[];

  const filteredTags = allTags.filter(
    (tag) =>
      tag.key.toLowerCase().includes(tagSearch.toLowerCase()) ||
      (tag.name?.toLowerCase() ?? '').includes(tagSearch.toLowerCase())
  );

  const activeTags = params.tags ? (params.tags as string).split(',') : [];
  const activeTypes = params.type ? (params.type as string).split(',') : [];

  const activeLocations =
    params.location === 'none'
      ? []
      : params.location === 'both'
        ? ['remote', 'local']
        : params.location === 'remote'
          ? ['remote']
          : ['local'];

  const handleClearAll = () => {
    setParams({
      location: 'none',
      tags: fixedTag ?? null,
      type: null,
    });
    onClose();
  };

  const handleTagToggle = (tagKey: string) => {
    let newTags: string[];
    if (activeTags.includes(tagKey)) {
      newTags = activeTags.filter((t: string) => t !== tagKey);
    } else {
      newTags = [...activeTags, tagKey];
    }
    setParam('tags', newTags.length > 0 ? newTags.join(',') : null);
  };

  const handleTypeToggle = (typeKey: QualifierTypeKey) => {
    let newTypes: string[];
    if (activeTypes.includes(typeKey)) {
      newTypes = activeTypes.filter((t: string) => t !== typeKey);
    } else {
      newTypes = [...activeTypes, typeKey];
    }
    setParam('type', newTypes.length > 0 ? newTypes.join(',') : null);
  };

  const handleLocationToggle = (locationKey: 'remote' | 'local') => {
    let newLocations: string[];
    if (activeLocations.includes(locationKey)) {
      newLocations = activeLocations.filter((l: string) => l !== locationKey);
    } else {
      newLocations = [...activeLocations, locationKey];
    }

    let newLocationValue: string;
    if (newLocations.length === 0) {
      newLocationValue = 'none';
    } else if (newLocations.length === 2) {
      newLocationValue = 'both';
    } else {
      newLocationValue = newLocations[0];
    }

    setParam('location', newLocationValue);
  };

  const hasAppliedFilters =
    params.location !== 'none' || !!params.tags || !!params.type;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      padding="lg"
      roundedSize="xl"
      border
      borderColor="neutral"
    >
      <div className="flex w-full flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{filterLabels.title}</h2>
          {hasAppliedFilters && (
            <Button
              variant="hoverable"
              color="text"
              size="sm"
              onClick={handleClearAll}
              label={filterLabels.clearAll.value}
            >
              {filterLabels.clearAll}
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="text-sm font-medium">{tableHeaders.location}</div>
          <Container
            background="none"
            border
            borderColor="card"
            roundedSize="xl"
            padding="md"
            className="flex flex-col gap-4"
          >
            <Checkbox
              id="filter-location-remote"
              name="filter-location-remote"
              size="sm"
              color="text"
              checked={activeLocations.includes('remote')}
              onChange={() => handleLocationToggle('remote')}
              label={locationOptions.remote}
              labelClassName="font-normal px-2 py-1"
            />

            <Checkbox
              id="filter-location-local"
              name="filter-location-local"
              size="sm"
              color="text"
              checked={activeLocations.includes('local')}
              onChange={() => handleLocationToggle('local')}
              label={locationOptions.local}
              labelClassName="font-normal px-2 py-1"
            />
          </Container>
        </div>

        {!fixedTag && (
          <div className="flex flex-col gap-4">
            <div className="text-sm font-medium">{tableHeaders.tags}</div>
            <SearchInput
              placeholder={filterLabels.searchTagsPlaceholder.value}
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
            />
            {isLoadingTags ? (
              <Container
                background="none"
                border
                borderColor="card"
                roundedSize="xl"
                padding="md"
                className="flex max-h-40 flex-col gap-4 overflow-y-auto"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-4 w-4 rounded" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </Container>
            ) : (
              <Container
                background="none"
                border
                borderColor="card"
                roundedSize="xl"
                padding="md"
                className="flex max-h-40 flex-col gap-4 overflow-y-auto"
              >
                {filteredTags.map((tag) => (
                  <Checkbox
                    key={tag.key}
                    id={`tag-${tag.key}`}
                    name={`tag-${tag.key}`}
                    size="sm"
                    color="text"
                    checked={activeTags.includes(tag.key)}
                    onChange={() => handleTagToggle(tag.key)}
                    label={tag.name || tag.key}
                    labelClassName="font-normal px-2 py-1"
                  />
                ))}
                {filteredTags.length === 0 && (
                  <span className="py-2 text-center text-sm text-neutral-500">
                    {filterLabels.noTagsFound}
                  </span>
                )}
              </Container>
            )}
          </div>
        )}

        {kind !== 'dictionary' && (
          <div className="flex flex-col gap-4">
            <div className="text-sm font-medium">{tableHeaders.type}</div>
            <Container
              background="none"
              border
              borderColor="card"
              roundedSize="xl"
              padding="md"
              className="flex flex-col gap-4"
            >
              {QUALIFIER_TYPE_KEYS.filter(
                (typeKey) => !kind || typeKey !== 'standard'
              ).map((typeKey) => (
                <Checkbox
                  key={typeKey}
                  id={`filter-type-${typeKey}`}
                  name={`filter-type-${typeKey}`}
                  size="sm"
                  color="text"
                  checked={activeTypes.includes(typeKey)}
                  onChange={() => handleTypeToggle(typeKey)}
                  label={qualifierTypes[typeKey]}
                  labelClassName="font-normal px-2 py-1"
                />
              ))}
            </Container>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-4">
          <Button
            onClick={onClose}
            label={filterLabels.close.value}
            variant="outline"
            color="text"
          >
            {filterLabels.close}
          </Button>
          <Button
            onClick={onClose}
            label={filterLabels.apply.value}
            color="text"
          >
            {filterLabels.apply}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
