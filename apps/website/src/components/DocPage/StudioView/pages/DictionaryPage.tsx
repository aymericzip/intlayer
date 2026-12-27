import { Button } from '@intlayer/design-system/button';
import {
  Columns2 as Columns,
  Filter,
  Plus,
  Trash2 as Trash,
} from '@intlayer/design-system/icons';
import { Checkbox, SearchInput } from '@intlayer/design-system/input';
import {
  DATA_TABLE_CLASS_NAMES,
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  EmptyState,
  TOOLBAR_BUTTON_CLASS_NAME,
} from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmationDialog } from '../ConfirmationDialog';
import { Highlighted } from '../Highlighted';
import {
  DICTIONARIES,
  type SampleDictionary,
  searchDictionaries,
} from '../samplePages';

const TAGS = [...new Set(DICTIONARIES.flatMap(({ tags }) => tags))];

/** List of dictionaries: search, selection, creation and deletion. */
export const DictionaryPage: FC = () => {
  const { dictionaries: labels } = useIntlayer('studio-guide');
  const [dictionaries, setDictionaries] =
    useState<readonly SampleDictionary[]>(DICTIONARIES);
  const [selectedKeys, setSelectedKeys] = useState<readonly string[]>([]);
  const [search, setSearch] = useState('');
  const [hasTags, setHasTags] = useState(true);
  const [createdCount, setCreatedCount] = useState(0);
  const [isFiltering, setIsFiltering] = useState(false);
  const [draftTag, setDraftTag] = useState<string>();
  const [filteredTag, setFilteredTag] = useState<string>();
  const listed = searchDictionaries(dictionaries, search).filter(
    ({ tags }) => !filteredTag || tags.includes(filteredTag)
  );

  const toggleKey = (key: string) =>
    setSelectedKeys(
      selectedKeys.includes(key)
        ? selectedKeys.filter((selectedKey) => selectedKey !== key)
        : [...selectedKeys, key]
    );
  const create = () => {
    const count = createdCount + 1;
    setCreatedCount(count);
    setSearch('');
    setDraftTag(undefined);
    setFilteredTag(undefined);
    setDictionaries([
      {
        key: `new-dictionary-${count}`,
        title: '-',
        tags: [],
        keyCount: 0,
      },
      ...dictionaries,
    ]);
  };
  const removeSelected = () => {
    setDictionaries(
      dictionaries.filter(({ key }) => !selectedKeys.includes(key))
    );
    setSelectedKeys([]);
  };

  return (
    <div className="flex min-h-0 w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="w-full max-w-md min-w-36">
            <SearchInput
              name="studio-view-search"
              aria-label={labels.searchPlaceholder.value}
              placeholder={labels.searchPlaceholder.value}
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
            />
          </div>
          <div className="relative shrink-0 max-md:hidden">
            <Button
              label={labels.filters.value}
              Icon={Filter}
              isExpanding
              variant="hoverable"
              color="text"
              className={TOOLBAR_BUTTON_CLASS_NAME}
              onClick={() => setIsFiltering(true)}
            >
              {labels.filters}
            </Button>
            {filteredTag && (
              <span className="pointer-events-none absolute -inset-e-1 -top-1 flex size-4 items-center justify-center rounded-full bg-text text-xs text-card">
                1
              </span>
            )}
          </div>
          <Highlighted id="columns" className="shrink-0 max-md:hidden">
            <Button
              label={labels.columns.value}
              Icon={Columns}
              isExpanding
              variant="hoverable"
              color="text"
              className={TOOLBAR_BUTTON_CLASS_NAME}
              aria-pressed={hasTags}
              onClick={() => setHasTags(!hasTags)}
            >
              {labels.columns}
            </Button>
          </Highlighted>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {selectedKeys.length > 0 && (
            <Highlighted id="delete">
              <Button
                label={labels.delete.value}
                Icon={Trash}
                variant="outline"
                color="error"
                onClick={removeSelected}
              >
                {`${labels.delete.value} (${selectedKeys.length})`}
              </Button>
            </Highlighted>
          )}
          <Highlighted id="create" className="shrink-0">
            <Button
              label={labels.create.value}
              Icon={Plus}
              isExpanding
              color="text"
              onClick={create}
            >
              {labels.create}
            </Button>
          </Highlighted>
        </div>
      </div>

      {listed.length === 0 ? (
        <EmptyState size="sm" glyph="searchOff" title={labels.empty} />
      ) : (
        <div className="shrink-0 overflow-hidden rounded-lg border border-neutral/20 bg-card/20">
          <DataTableContainer>
            <thead>
              <tr>
                <DataTableHeaderCell className="w-px" />
                <DataTableHeaderCell>{labels.key}</DataTableHeaderCell>
                <DataTableHeaderCell>{labels.title}</DataTableHeaderCell>
                {hasTags && (
                  <DataTableHeaderCell className="max-md:hidden">
                    {labels.tags}
                  </DataTableHeaderCell>
                )}
              </tr>
            </thead>
            <tbody>
              {listed.map(({ key, title, tags }) => (
                <tr
                  key={key}
                  className={cn(
                    DATA_TABLE_CLASS_NAMES.row,
                    selectedKeys.includes(key) && 'bg-text/5'
                  )}
                  onClick={() => toggleKey(key)}
                >
                  <DataTableCell onClick={(event) => event.stopPropagation()}>
                    <Checkbox
                      size="sm"
                      color="text"
                      name={`dictionary-${key}`}
                      aria-label={key}
                      checked={selectedKeys.includes(key)}
                      onChange={() => toggleKey(key)}
                    />
                  </DataTableCell>
                  <DataTableCell>
                    <bdi dir="ltr" className="font-medium text-text">
                      {key}
                    </bdi>
                  </DataTableCell>
                  <DataTableCell>{title}</DataTableCell>
                  {hasTags && (
                    <DataTableCell className="max-md:hidden">
                      <span className="flex gap-1.5">
                        {tags.map((tag) => (
                          <Tag key={tag} size="xs" roundedSize="full">
                            {tag}
                          </Tag>
                        ))}
                      </span>
                    </DataTableCell>
                  )}
                </tr>
              ))}
            </tbody>
          </DataTableContainer>
        </div>
      )}

      <ConfirmationDialog
        isOpen={isFiltering}
        title={labels.filters}
        confirmLabel={labels.filters.value}
        onConfirm={() => {
          setFilteredTag(draftTag);
          setIsFiltering(false);
        }}
        onCancel={() => {
          setDraftTag(filteredTag);
          setIsFiltering(false);
        }}
      >
        <span className="text-sm font-medium">{labels.tags}</span>
        <span className="flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <Button
              key={tag}
              label={tag}
              size="sm"
              color="text"
              variant={draftTag === tag ? 'default' : 'outline'}
              aria-pressed={draftTag === tag}
              onClick={() => setDraftTag(draftTag === tag ? undefined : tag)}
            >
              {tag}
            </Button>
          ))}
        </span>
      </ConfirmationDialog>
    </div>
  );
};
