import type { GetDictionariesUpdateTimestampResult } from '@intlayer/backend-contract/dictionary';

export type IndexedDictionary = { id: string; key: string };

/**
 * Lists the dictionaries of the light index, last updated first.
 *
 * @param index - Answer of `useGetDictionariesIndex`.
 */
export const listIndexedDictionaries = (
  index: GetDictionariesUpdateTimestampResult['data'] | undefined
): IndexedDictionary[] =>
  Object.entries(index ?? {})
    .sort(([, first], [, second]) => second.updatedAt - first.updatedAt)
    .map(([id, { key }]) => ({ id, key }));
