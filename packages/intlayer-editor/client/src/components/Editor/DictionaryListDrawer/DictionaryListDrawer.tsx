import { Button } from '@intlayer/design-system/button';
import {
  useDictionariesRecord,
  useEditedContent,
  useFocusUnmergedDictionary,
} from '@intlayer/design-system/editor';
import { useSearch } from '@intlayer/design-system/hooks';
import { SearchInput } from '@intlayer/design-system/input';
import {
  RightDrawer,
  useRightDrawerActions,
} from '@intlayer/design-system/right-drawer';
import { Tag } from '@intlayer/design-system/tag';
import type { Dictionary } from '@intlayer/types/dictionary';
import Fuse from 'fuse.js';
import { ChevronRight, Pencil } from 'lucide-react';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useMemo } from 'preact/hooks';
import { getDrawerIdentifier } from '../DictionaryEditionDrawer/useDictionaryEditionDrawer';
import { PushDictionariesButton } from '../PushDictionariesButton';
import { dictionaryListDrawerIdentifier } from './dictionaryListDrawerIdentifier';

export const DictionaryListDrawer: FunctionComponent = () => {
  const { drawerTitle, buttonLabel } = useIntlayer('dictionary-list-drawer');
  const { set: setDrawers } = useRightDrawerActions();

  const { localeDictionaries } = useDictionariesRecord();
  const { editedContent } = useEditedContent();
  const { setFocusedContent } = useFocusUnmergedDictionary();
  const { setSearch, search } = useSearch();

  const dictionariesArray = useMemo(
    () => Object.values(localeDictionaries ?? {}),
    [localeDictionaries]
  );

  // Indexing is O(n) over every dictionary, so it must not run on each render
  const fuse = useMemo(
    () =>
      new Fuse(dictionariesArray, {
        keys: ['key', 'title', 'filePath', 'description', 'tags'],
        threshold: 0.3,
        includeScore: true,
      }),
    [dictionariesArray]
  );

  // Filter dictionaries based on search
  const filteredDictionaries = useMemo(() => {
    const trimmedSearch = search?.trim() ?? '';

    if (trimmedSearch === '') {
      return dictionariesArray;
    }

    return fuse.search(trimmedSearch).map((result) => result.item);
  }, [search, fuse, dictionariesArray]);

  const handleClickDictionary = (dictionary: Dictionary) => {
    setFocusedContent({
      dictionaryKey: dictionary.key!,
      dictionaryLocalId: dictionary.localId!,
      keyPath: [],
    });

    setDrawers({
      [dictionaryListDrawerIdentifier]: false,
      [getDrawerIdentifier(dictionary.key!)]: true,
    });
  };

  const editedDictionaryKeys = useMemo(
    () => new Set(Object.keys(editedContent ?? {})),
    [editedContent]
  );

  return (
    <RightDrawer
      title={drawerTitle.label.value}
      identifier={dictionaryListDrawerIdentifier}
    >
      <div className="flex items-center gap-2 p-3 pb-4">
        <SearchInput
          placeholder="Search dictionaries"
          onChange={(event) => setSearch(event.currentTarget.value)}
          type="search"
        />
        <PushDictionariesButton identifier="push-dictionaries-drawer" />
      </div>
      <ul className="flex flex-col gap-1">
        {filteredDictionaries.map((dictionary) => (
          <li key={dictionary.localId!} className="w-full">
            <Button
              label={
                buttonLabel.label({ dictionaryLocalId: dictionary.localId! })
                  .value
              }
              onClick={() => handleClickDictionary(dictionary)}
              variant="hoverable"
              color="text"
              IconRight={ChevronRight}
              size="md"
              isFullWidth
              Icon={
                editedDictionaryKeys.has(dictionary.localId!)
                  ? Pencil
                  : undefined
              }
            >
              <div className="flex items-center gap-2 py-1">
                <div className="flex max-w-full flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 py-1.5">
                    <Tag color="text" roundedSize="full" size="xs">
                      {dictionary.key}
                    </Tag>
                    {dictionary.filePath && (
                      <Tag color="neutral" roundedSize="full" size="xs">
                        {dictionary.filePath.split(/[\\/]/).pop()}
                      </Tag>
                    )}
                    {dictionary.id && (
                      <Tag color="success" roundedSize="full" size="xs">
                        remote
                      </Tag>
                    )}
                  </div>
                  <span>
                    {(dictionary.title ?? '').length > 0
                      ? dictionary.title
                      : dictionary.key}
                  </span>
                </div>
              </div>
            </Button>
          </li>
        ))}
      </ul>
    </RightDrawer>
  );
};
