import type { GetDictionariesParams } from '@intlayer/backend-contract/dictionary';
import { mergeDictionaries } from '@intlayer/core/dictionaryManipulator';
import {
  useDeleteDictionaries,
  useGetDictionaries,
  usePushDictionaries,
} from '@intlayer/design-system/api';
import { useDictionariesRecord } from '@intlayer/design-system/editor';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import type { Dictionary } from '@intlayer/types/dictionary';
import { keepPreviousData } from '@tanstack/react-query';
import type {
  ColumnVisibilityState,
  RowSelectionState,
} from '@tanstack/react-table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { useVisualEditorKeys } from '#hooks/useVisualEditorKeys';
import {
  type DictionaryListKind,
  getDictionaryQueryTypes,
  getMatchesFilterTypes,
  getMatchesListKind,
} from './dictionaryFilterType';

const searchParams = {
  page: { type: 'number', fallbackValue: 1 },
  pageSize: { type: 'number', fallbackValue: 20 },
  search: { type: 'string', fallbackValue: '' },
  sortBy: { type: 'string', fallbackValue: 'updatedAt' },
  sortOrder: { type: 'string', fallbackValue: 'desc' },
  location: { type: 'string', fallbackValue: 'none' },
  tags: { type: 'string', fallbackValue: '' },
  type: { type: 'string', fallbackValue: '' },
} as const;

type UseDictionaryDashboardOptions = {
  fixedTag?: string;
  /** Restrict the list to plain dictionaries, collections or variants. */
  kind?: DictionaryListKind;
};

export const useDictionaryDashboard = (
  options?: UseDictionaryDashboardOptions
) => {
  const fixedTag = options?.fixedTag;
  const kind = options?.kind;

  // Search & Pagination Params
  const { params, setParam, setParams } = useSearchParamState(searchParams);

  const { isOpen } = useDashboardRightPanel();
  const visualEditorKeys = useVisualEditorKeys();
  const activeVisualEditorKeys =
    isOpen(DashboardRightPanelId.VisualEditor) && visualEditorKeys.length > 0
      ? visualEditorKeys
      : undefined;

  const { localeDictionaries } = useDictionariesRecord();
  const localeOnlyDicts = useMemo(
    () =>
      Object.values(localeDictionaries ?? {}).filter(
        (dictionary): dictionary is Dictionary => !dictionary.id
      ),
    [localeDictionaries]
  );
  const { search, tags, type, location } = params;
  const filteredLocaleOnlyDicts = useMemo(() => {
    let list = localeOnlyDicts;
    if (fixedTag) {
      list = list.filter((d) => d.tags?.includes(fixedTag));
    }
    if (activeVisualEditorKeys) {
      list = list.filter((d) => activeVisualEditorKeys.includes(d.key));
    }
    if (kind) {
      list = list.filter((d) => getMatchesListKind(d, kind));
    }
    if (location === 'remote') return [];
    const selectedTags = fixedTag || !tags ? [] : tags.split(',');
    const selectedTypes = type && kind !== 'dictionary' ? type.split(',') : [];
    const query = search.trim().toLowerCase();
    return list.filter(
      (dictionary) =>
        getMatchesFilterTypes(dictionary, selectedTypes) &&
        (!selectedTags.length ||
          selectedTags.some((tag) => dictionary.tags?.includes(tag))) &&
        (!query ||
          [
            dictionary.key,
            dictionary.title,
            dictionary.description,
            ...(dictionary.tags ?? []),
          ].some((value) => value?.toLowerCase().includes(query)))
    );
  }, [
    localeOnlyDicts,
    activeVisualEditorKeys,
    fixedTag,
    kind,
    search,
    tags,
    type,
    location,
  ]);

  // Modals & Selection State
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);
  const [editingDictionaryKey, setEditingDictionaryKey] = useState<
    string | null
  >(null);
  const [dictionaryToDelete, setDictionaryToDelete] = useState<
    string | string[] | null
  >(null);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);

  const [rowSelection, setRowSelection] = usePersistedStore<RowSelectionState>(
    fixedTag ? `dict-selection-${fixedTag}` : 'dict-selection',
    {}
  );
  const [columnVisibility, setColumnVisibility] =
    usePersistedStore<ColumnVisibilityState>('dict-visibility', {
      id: false,
      createdAt: false,
    });

  // Queries & Mutations
  const filteredQuery: GetDictionariesParams = {
    kind,
    type: getDictionaryQueryTypes(type, kind),
    search: params.search,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
    tags: fixedTag ? [fixedTag] : params.tags,
    location:
      params.location !== 'none'
        ? (params.location as 'none' | 'remote' | 'local' | 'both')
        : undefined,
    keys: activeVisualEditorKeys,
  };
  /** Every dictionary the page can list, whatever its filters. */
  const scopeQuery: GetDictionariesParams = {
    kind,
    tags: fixedTag ? [fixedTag] : undefined,
    sortBy: 'key',
    sortOrder: 'asc',
  };
  const { data, isPending, isError, refetch } = useGetDictionaries(
    { ...filteredQuery, page: params.page, pageSize: params.pageSize },
    { placeholderData: keepPreviousData }
  );

  const { mutateAsync: deleteDictionaries, isPending: isDeleting } =
    useDeleteDictionaries();
  const { mutateAsync: pushDicts, isPending: isMerging } =
    usePushDictionaries();

  useEffect(() => {
    if (data && params.page > Math.max(1, data.total_pages ?? 1)) {
      setParam('page', Math.max(1, data.total_pages ?? 1));
    }
  }, [data, params.page, setParam]);

  useEffect(() => {
    if (isPending) return;

    const selectedKeys = Object.keys(rowSelection).filter(
      (key) => rowSelection[key]
    );
    if (selectedKeys.length === 0) return;

    const visibleDicts =
      params.page === 1
        ? [...filteredLocaleOnlyDicts, ...(data?.data ?? [])]
        : (data?.data ?? []);

    const visibleKeys = new Set(
      visibleDicts.flatMap((dictionary) => [dictionary.id, dictionary.key])
    );
    const remainingKeys = selectedKeys.filter((key) => visibleKeys.has(key));
    if (remainingKeys.length !== selectedKeys.length) {
      setRowSelection(
        Object.fromEntries(remainingKeys.map((key) => [key, true]))
      );
    }
  }, [
    isPending,
    data?.data,
    filteredLocaleOnlyDicts,
    params.page,
    rowSelection,
    setRowSelection,
  ]);

  // Detect duplicate dictionary pairs (same key, at least one with undefined filePath)
  const duplicatePairs = useMemo<[Dictionary, Dictionary][]>(() => {
    const byKey = new Map<string, Dictionary[]>();
    const allDicts: Dictionary[] = [
      ...filteredLocaleOnlyDicts,
      ...(data?.data ?? []),
    ];
    for (const dict of allDicts) {
      const existing = byKey.get(dict.key) ?? [];
      byKey.set(dict.key, [...existing, dict]);
    }
    const pairs: [Dictionary, Dictionary][] = [];
    for (const [, group] of byKey) {
      if (group.length >= 2 && group.some((d) => !d.filePath)) {
        pairs.push([group[0], group[1]] as [Dictionary, Dictionary]);
      }
    }
    return pairs;
  }, [filteredLocaleOnlyDicts, data?.data]);

  // One request for the whole selection: a single toast and a single refresh
  const onConfirmDelete = useCallback(async () => {
    if (!dictionaryToDelete) return;

    const rowIds = [dictionaryToDelete].flat();
    const allDictionaries = [...filteredLocaleOnlyDicts, ...(data?.data ?? [])];
    // Rows of local-only dictionaries have no backend id: nothing to delete
    const dictionaryIds = rowIds.flatMap((rowId) => {
      const dictionary = allDictionaries.find(
        ({ id, key }) => id === rowId || key === rowId
      );

      return dictionary?.id ? [dictionary.id] : [];
    });

    try {
      if (dictionaryIds.length > 0) {
        await deleteDictionaries({ dictionaryIds });
      }

      setDictionaryToDelete(null);
      setRowSelection({});
    } catch {
      // The query provider toasts the error; the modal stays open to retry
    } finally {
      await refetch();
    }
  }, [
    dictionaryToDelete,
    deleteDictionaries,
    refetch,
    setRowSelection,
    filteredLocaleOnlyDicts,
    data?.data,
  ]);

  // Each entry: target values win; source fills missing keys; sources are
  // deleted after every target is pushed, both in a single request
  const onConfirmMerge = useCallback(
    async (pairs: { target: Dictionary; source: Dictionary }[]) => {
      const mergedTargets = pairs.flatMap(({ target, source }) =>
        target.id
          ? [
              {
                ...target,
                content: mergeDictionaries([target, source]).content,
              },
            ]
          : []
      );
      const sourceIds = pairs.flatMap(({ source }) =>
        source.id ? [source.id] : []
      );

      try {
        if (mergedTargets.length > 0) {
          await pushDicts({ dictionaries: mergedTargets });
        }

        if (sourceIds.length > 0) {
          await deleteDictionaries({ dictionaryIds: sourceIds });
        }

        setIsMergeModalOpen(false);
      } catch {
        // The query provider toasts the error; the modal stays open to retry
      } finally {
        await refetch();
      }
    },
    [pushDicts, deleteDictionaries, refetch]
  );

  return {
    fixedTag,
    kind,
    params,
    setParam,
    setParams,
    queries: { filteredQuery, scopeQuery },
    state: {
      isCreationModalOpen,
      setIsCreationModalOpen,
      isFiltersModalOpen,
      setIsFiltersModalOpen,
      editingDictionaryKey,
      setEditingDictionaryKey,
      dictionaryToDelete,
      setDictionaryToDelete,
      isMergeModalOpen,
      setIsMergeModalOpen,
      rowSelection,
      setRowSelection,
      columnVisibility,
      setColumnVisibility,
      isDeleting,
      isMerging,
    },
    data: {
      // The server filters before paginating. Local drafts only appear on page one.
      dictionaries:
        params.page === 1
          ? [...filteredLocaleOnlyDicts, ...(data?.data ?? [])]
          : (data?.data ?? []),
      isError,
      localOnlyCount: filteredLocaleOnlyDicts.length,
      totalItems: (data?.total_items ?? 0) + filteredLocaleOnlyDicts.length,
      totalPages: data?.total_pages ?? 1,
      isPending,
      duplicatePairs,
    },
    actions: { refetch, onConfirmDelete, onConfirmMerge },
  };
};
