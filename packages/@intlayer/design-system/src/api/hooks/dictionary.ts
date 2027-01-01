'use client';

import type {
  AddDictionaryBody,
  DeleteDictionariesBody,
  DeleteDictionaryParam,
  GetDictionariesParams,
  GetDictionaryParams,
  GetDictionaryQuery,
  PushDictionariesBody,
  UpdateDictionaryBody,
} from '@intlayer/backend-contract/dictionary';
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import {
  type PushDictionariesProgressState,
  pushDictionariesInBatches,
} from '../pushDictionariesInBatches';
import { useDictionaryAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery, useAuthEnable } from './utils';

export const useGetDictionaries = (
  filters?: GetDictionariesParams,
  options?: AppQueryOptions
) => {
  const dictionaryAPI = useDictionaryAPI();

  return useAppQuery({
    queryKey: ['dictionaries', filters],
    queryFn: ({ signal }) => dictionaryAPI.getDictionaries(filters, { signal }),
    // placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

export const useInfiniteGetDictionaries = (
  filters?: Omit<GetDictionariesParams, 'page'>,
  options?: { enabled?: boolean }
) => {
  const dictionaryAPI = useDictionaryAPI();
  const { enable } = useAuthEnable({
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
  });

  return useInfiniteQuery({
    queryKey: ['dictionaries', 'infinite', filters],
    queryFn: async ({ pageParam = 1, signal }) => {
      const res = await dictionaryAPI.getDictionaries(
        { ...filters, page: pageParam },
        { signal }
      );
      return res;
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.data?.length) return undefined;
      const currentPage = lastPage.page ?? 1;
      const totalPages = lastPage.total_pages ?? 1;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: options?.enabled === false ? false : enable,
  });
};

export const useGetDictionariesKeys = (options?: AppQueryOptions) => {
  const dictionaryAPI = useDictionaryAPI();

  return useAppQuery({
    queryKey: ['dictionariesKeys'],
    queryFn: () => dictionaryAPI.getDictionariesKeys(),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Lists every dictionary of the project as `id → { key, updatedAt }`, without
 * the content: for pickers and searches. The key starts with `dictionaries`,
 * so what refreshes the lists (edit, project switch…) refreshes it too.
 */
export const useGetDictionariesIndex = (options?: AppQueryOptions) => {
  const dictionaryAPI = useDictionaryAPI();

  return useAppQuery({
    queryKey: ['dictionaries', 'index'],
    queryFn: ({ signal }) =>
      dictionaryAPI.getDictionariesUpdateTimestamp({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

export const useGetDictionary = (
  dictionaryKey: GetDictionaryParams['dictionaryKey'],
  version?: GetDictionaryQuery['version'],
  options?: AppQueryOptions
) => {
  const dictionaryAPI = useDictionaryAPI();
  const { projectId } = useAuthEnable({});

  return useAppQuery({
    // Scoped by project: switching project must never serve the dictionary
    // cached for the previous one.
    queryKey: ['dictionary', dictionaryKey, projectId],
    queryFn: ({ signal }) =>
      dictionaryAPI.getDictionary(dictionaryKey, version, {
        signal,
      }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

export const useAddDictionary = () => {
  const dictionaryAPI = useDictionaryAPI();

  return useMutation({
    mutationKey: ['dictionaries'],
    mutationFn: (args: AddDictionaryBody) => dictionaryAPI.addDictionary(args),
    meta: {
      signal: 'dictionary_created',
      invalidateQueries: [['dictionaries'], ['dictionariesKeys']],
    },
  });
};

/**
 * Pushes dictionaries in parallel batches, so large sets stay below the
 * request size limit. `progress` follows the push in flight, and keeps the
 * last state once it settles (`null` before the first push).
 */
export const usePushDictionaries = () => {
  const dictionaryAPI = useDictionaryAPI();
  const [progress, setProgress] =
    useState<PushDictionariesProgressState | null>(null);

  const mutation = useMutation({
    mutationKey: ['dictionaries'],
    mutationFn: (args: PushDictionariesBody) =>
      pushDictionariesInBatches(
        args.dictionaries,
        (batch) => dictionaryAPI.pushDictionaries(batch),
        { onProgress: setProgress }
      ),
    meta: {
      signal: 'dictionaries_pushed',
      invalidateQueries: [
        ['dictionaries'],
        ['dictionary'],
        ['dictionariesKeys'],
      ],
    },
  });

  return { ...mutation, progress };
};

export const useUpdateDictionary = () => {
  const dictionaryAPI = useDictionaryAPI();

  return useMutation({
    mutationKey: ['dictionaries'],
    mutationFn: (args: UpdateDictionaryBody) =>
      dictionaryAPI.updateDictionary(args),
    meta: {
      signal: 'dictionary_updated',
      invalidateQueries: [
        ['dictionaries'],
        ['dictionary'],
        ['dictionariesKeys'],
      ],
    },
  });
};

export const useDeleteDictionary = () => {
  const dictionaryAPI = useDictionaryAPI();

  return useMutation({
    mutationKey: ['dictionaries'],
    mutationFn: (args: DeleteDictionaryParam) =>
      dictionaryAPI.deleteDictionary(args.dictionaryId),
    meta: {
      signal: 'dictionary_deleted',
      invalidateQueries: [
        ['dictionaries'],
        ['dictionary'],
        ['dictionariesKeys'],
      ],
    },
  });
};

/**
 * Deletes several dictionaries in one request: one response, one toast and
 * one refresh of the lists, whatever the number of dictionaries.
 */
export const useDeleteDictionaries = () => {
  const dictionaryAPI = useDictionaryAPI();

  return useMutation({
    mutationKey: ['dictionaries'],
    mutationFn: (args: DeleteDictionariesBody) =>
      dictionaryAPI.deleteDictionaries(args),
    meta: {
      signal: 'dictionaries_deleted',
      invalidateQueries: [
        ['dictionaries'],
        ['dictionary'],
        ['dictionariesKeys'],
      ],
    },
  });
};
