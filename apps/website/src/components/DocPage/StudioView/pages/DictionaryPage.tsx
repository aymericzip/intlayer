import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  Columns2,
  FileText,
  Plus,
  Trash2 as Trash,
} from '@intlayer/design-system/icons';
import { Checkbox, Input } from '@intlayer/design-system/input';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GuideBadge } from '../GuideCard';
import { Highlighted } from '../Highlighted';
import {
  DICTIONARIES,
  type SampleDictionary,
  searchDictionaries,
} from '../samplePages';

const ROW_GRID =
  'grid grid-cols-[1.25rem_minmax(0,1.4fr)_minmax(0,1fr)] items-center gap-3 px-3 md:grid-cols-[1.25rem_minmax(0,1.4fr)_minmax(0,1.4fr)_minmax(0,1fr)]';

/** List of dictionaries: search, selection, creation and deletion. */
export const DictionaryPage: FC = () => {
  const { dictionaries: labels } = useIntlayer('studio-guide');
  const [dictionaries, setDictionaries] =
    useState<readonly SampleDictionary[]>(DICTIONARIES);
  const [selectedKeys, setSelectedKeys] = useState<readonly string[]>([]);
  const [search, setSearch] = useState('');
  const [hasTags, setHasTags] = useState(true);
  const [createdCount, setCreatedCount] = useState(0);
  const listed = searchDictionaries(dictionaries, search);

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
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-40 flex-1">
          <Input
            size="sm"
            type="search"
            aria-label={labels.searchPlaceholder.value}
            placeholder={labels.searchPlaceholder.value}
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </span>
        <Highlighted id="columns" className="max-md:hidden">
          <Button
            label={labels.columns.value}
            Icon={Columns2}
            variant="outline"
            color="text"
            size="sm"
            aria-pressed={hasTags}
            onClick={() => setHasTags(!hasTags)}
          >
            {labels.columns}
          </Button>
        </Highlighted>
        {selectedKeys.length > 0 && (
          <Highlighted id="delete">
            <Button
              label={labels.delete.value}
              Icon={Trash}
              variant="outline"
              color="error"
              size="sm"
              onClick={removeSelected}
            >
              {`${labels.delete.value} (${selectedKeys.length})`}
            </Button>
          </Highlighted>
        )}
        <Highlighted id="create">
          <Button
            label={labels.create.value}
            Icon={Plus}
            color="text"
            size="sm"
            onClick={create}
          >
            {labels.create}
          </Button>
        </Highlighted>
      </div>
      <Container
        roundedSize="xl"
        background="none"
        border
        className="shrink-0 overflow-hidden border-neutral/20"
      >
        <div className={cn(ROW_GRID, 'h-9 text-xs text-muted-foreground')}>
          <span />
          <span>{labels.key}</span>
          <span>{labels.title}</span>
          <span className="max-md:hidden">{hasTags && labels.tags}</span>
        </div>
        {listed.length === 0 && (
          <span className="border-t border-neutral/20 p-6 text-center text-sm text-muted-foreground">
            {labels.empty}
          </span>
        )}
        {listed.map(({ key, title, tags }) => (
          <label
            key={key}
            className={cn(
              ROW_GRID,
              'h-11 cursor-pointer border-t border-neutral/20 transition-colors hover:bg-text/5',
              selectedKeys.includes(key) && 'bg-text/10'
            )}
          >
            <Checkbox
              size="sm"
              name={`dictionary-${key}`}
              checked={selectedKeys.includes(key)}
              onChange={() => toggleKey(key)}
            />
            <span className="flex min-w-0 items-center gap-2 font-mono text-xs">
              <FileText className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{key}</span>
            </span>
            <span className="truncate text-sm font-medium">{title}</span>
            <span className="flex gap-1 max-md:hidden">
              {hasTags &&
                tags.map((tag) => <GuideBadge key={tag}>{tag}</GuideBadge>)}
            </span>
          </label>
        ))}
      </Container>
    </>
  );
};
