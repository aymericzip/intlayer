import type {
  AnalyticsFunnel,
  AnalyticsFunnelAPI,
} from '@/types/analytics.types';

/**
 * Maps a saved funnel to an API response.
 *
 * @param funnel - The funnel to map.
 */
export const mapFunnelToAPI = (funnel: AnalyticsFunnel): AnalyticsFunnelAPI =>
  ({
    id: String(funnel.id),
    projectId: String(funnel.projectId),
    name: funnel.name,
    steps: funnel.steps,
    creatorId: funnel.creatorId ? String(funnel.creatorId) : undefined,
    createdAt: funnel.createdAt,
    updatedAt: funnel.updatedAt,
  }) as AnalyticsFunnelAPI;
