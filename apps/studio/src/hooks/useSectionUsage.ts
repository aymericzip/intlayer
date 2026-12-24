import {
  useGetAnalyticsAudience,
  useGetAssets,
  useSession,
} from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { useEffect } from 'react';
import { useSessionScopeId } from './useScopedSidebarEntries';

/** Whether the project already holds something to show in these sections. */
export type SectionUsage = { analytics: boolean; assets: boolean };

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
  const options = {
    enabled: Boolean(session?.project),
    staleTime: USAGE_STALE_TIME_MS,
  };
  const audienceQuery = useGetAnalyticsAudience('30d', options);
  const assetsQuery = useGetAssets(1, 1, options);

  // A placeholder is the report of the previous project
  const audience = audienceQuery.isPlaceholderData
    ? undefined
    : audienceQuery.data?.data;
  const assetCount = assetsQuery.data?.total_items;

  const analytics = audience
    ? audience.dataSince !== null || audience.viewsInRange > 0
    : knownUsage.analytics;
  const assets =
    typeof assetCount === 'number' ? assetCount > 0 : knownUsage.assets;

  useEffect(() => {
    if (!scopeId) return;
    if (knownUsage.analytics === analytics && knownUsage.assets === assets) {
      return;
    }
    setKnownUsage({ analytics, assets });
  }, [scopeId, analytics, assets, knownUsage, setKnownUsage]);

  return { analytics: analytics ?? false, assets: assets ?? false };
};
