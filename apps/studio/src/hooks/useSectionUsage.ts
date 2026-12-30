import {
  useGetAnalyticsAudience,
  useGetAssets,
  useGetDictionaries,
  useSession,
} from '@intlayer/design-system/api';
import { useDictionariesRecord } from '@intlayer/design-system/editor';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import type { Dictionary } from '@intlayer/types/dictionary';
import { useEffect, useMemo } from 'react';
import { getMatchesListKind } from '#components/Dashboard/DictionaryListDashboard/dictionaryFilterType';
import { useSessionScopeId } from './useScopedSidebarEntries';

/** Whether the project already holds something to show in these sections. */
export type SectionUsage = {
  analytics: boolean;
  assets: boolean;
  collections: boolean;
  tags: boolean;
};

const USAGE_STALE_TIME_MS = 5 * 60 * 1000;

const EMPTY_USAGE: Partial<SectionUsage> = {};

/**
 * Sections of the project that have content. The last known answer is kept
 * per user and project, so the sidebar does not move at each visit.
 */
export const useSectionUsage = (): SectionUsage => {
  const { session } = useSession();
  const scopeId = useSessionScopeId();
  const [knownUsage, setKnownUsage] = usePersistedStore<Partial<SectionUsage>>(
    `intlayer:section-usage:${scopeId}`,
    EMPTY_USAGE
  );
  const isEnabled = Boolean(session?.project);
  const options = { enabled: isEnabled, staleTime: USAGE_STALE_TIME_MS };
  const audienceQuery = useGetAnalyticsAudience('30d', options);
  const assetsQuery = useGetAssets(1, 1, options);
  const dictionariesQuery = useGetDictionaries(
    { page: 1, pageSize: 200 },
    { enabled: isEnabled }
  );
  const { localeDictionaries } = useDictionariesRecord();

  // A placeholder is the report of the previous project
  const audience = audienceQuery.isPlaceholderData
    ? undefined
    : audienceQuery.data?.data;
  const assetCount = assetsQuery.data?.total_items;
  const remoteDictionaries = dictionariesQuery.data?.data;

  const analytics = audience
    ? audience.dataSince !== null || audience.viewsInRange > 0
    : knownUsage.analytics;
  const assets =
    typeof assetCount === 'number' ? assetCount > 0 : knownUsage.assets;

  const dictionaryUsage = useMemo(() => {
    if (!remoteDictionaries) return undefined;

    const dictionaries: Dictionary[] = [
      ...(remoteDictionaries as Dictionary[]),
      ...Object.values(localeDictionaries ?? {}),
    ];

    return {
      collections: dictionaries.some((dictionary) =>
        getMatchesListKind(dictionary, 'collection')
      ),
      tags: dictionaries.some(({ tags }) => (tags?.length ?? 0) > 0),
    };
  }, [remoteDictionaries, localeDictionaries]);
  const { collections, tags } = dictionaryUsage ?? knownUsage;

  useEffect(() => {
    if (!scopeId) return;
    if (
      knownUsage.analytics === analytics &&
      knownUsage.assets === assets &&
      knownUsage.collections === collections &&
      knownUsage.tags === tags
    ) {
      return;
    }
    setKnownUsage({ analytics, assets, collections, tags });
  }, [
    scopeId,
    analytics,
    assets,
    collections,
    tags,
    knownUsage,
    setKnownUsage,
  ]);

  return {
    analytics: analytics ?? false,
    assets: assets ?? false,
    collections: collections ?? false,
    tags: tags ?? false,
  };
};
