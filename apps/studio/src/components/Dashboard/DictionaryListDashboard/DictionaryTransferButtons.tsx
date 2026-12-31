import type { GetDictionariesParams } from '@intlayer/backend-contract/dictionary';
import { useDictionaryAPI } from '@intlayer/design-system/api';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { fetchAllPages } from '#components/DataTransfer/exportItems';
import { ImportButton } from '#components/DataTransfer/ImportButton';
import {
  importDictionaries,
  parseDictionary,
  toPortableDictionary,
} from './dictionaryTransfer';

type DictionaryTransferButtonsProps = {
  /** Dictionaries the page can list: its kind, or its tag. */
  scopeQuery: GetDictionariesParams;
  /** Scope, search, filters and sort of the page. */
  filteredQuery: GetDictionariesParams;
  hasFilters: boolean;
  selectedDictionaries: Dictionary[];
  /** An import writes whole dictionaries. */
  canImport: boolean;
};

/** Export and import of the dictionaries saved in Studio. */
export const DictionaryTransferButtons: FC<DictionaryTransferButtonsProps> = ({
  scopeQuery,
  filteredQuery,
  hasFilters,
  selectedDictionaries,
  canImport,
}) => {
  const dictionaryAPI = useDictionaryAPI();

  return (
    <>
      <ExportButton<Dictionary>
        fileName={scopeQuery.kind ?? 'dictionaries'}
        hasFilters={hasFilters}
        selectedItems={selectedDictionaries}
        formatItem={toPortableDictionary}
        getItems={async ({ isFiltered, ...request }) =>
          (await fetchAllPages(
            (page, pageSize) =>
              dictionaryAPI.getDictionaries({
                ...(isFiltered ? filteredQuery : scopeQuery),
                page,
                pageSize,
              }),
            request
          )) as Dictionary[]
        }
      />
      <ImportButton
        parseItem={parseDictionary}
        importItems={async (dictionaries) =>
          importDictionaries(
            dictionaries,
            await fetchAllPages(
              (page, pageSize) =>
                dictionaryAPI.getDictionaries({
                  sortBy: 'key',
                  sortOrder: 'asc',
                  page,
                  pageSize,
                }),
              { signal: new AbortController().signal }
            ),
            (batch) => dictionaryAPI.pushDictionaries(batch)
          )
        }
        invalidateQueries={[
          ['dictionaries'],
          ['dictionary'],
          ['dictionariesKeys'],
        ]}
        disabled={!canImport}
      />
    </>
  );
};
