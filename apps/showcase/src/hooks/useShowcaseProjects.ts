import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ApiSuccessResponse,
  PaginatedApiResponse,
} from '#/server/responses';
import type { VoteResult } from '#/server/types';
import type { ShowcaseProject } from '#/utils/projectActions/types';

/** Prefix of every showcase query key, invalidated after a change. */
const SHOWCASE_QUERY_KEY = 'showcase';

/** Same-origin API of the showcase app (`src/routes/api/projects`). */
const PROJECTS_API_PATH = '/api/projects';

/**
 * Calls the showcase API with the visitor's cookies.
 *
 * @throws With the API's message when the request fails.
 */
const requestShowcaseApi = async <Result>(
  path: string,
  init?: RequestInit
): Promise<Result> => {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: init?.body
      ? { 'content-type': 'application/json', ...init.headers }
      : init?.headers,
  });
  const result = (await response.json().catch(() => null)) as
    | (Result & { error?: { message?: string } })
    | null;

  if (!response.ok || !result) {
    throw new Error(
      result?.error?.message ?? `Request failed (${response.status})`
    );
  }

  return result;
};

export type ShowcaseProjectsQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
  selectedUseCases?: string[];
  isOpenSource?: boolean;
};

const toSearchParameters = (query: ShowcaseProjectsQuery): string => {
  const searchParameters = new URLSearchParams();

  if (query.page) searchParameters.set('page', String(query.page));
  if (query.pageSize) searchParameters.set('pageSize', String(query.pageSize));
  if (query.search) searchParameters.set('search', query.search);
  if (query.isOpenSource) searchParameters.set('isOpenSource', 'true');

  for (const useCase of query.selectedUseCases ?? []) {
    searchParameters.append('selectedUseCases', useCase);
  }

  return searchParameters.toString();
};

/** Page of projects, best voted first. */
export const useGetShowcaseProjects = (query: ShowcaseProjectsQuery) =>
  useQuery({
    queryKey: [SHOWCASE_QUERY_KEY, 'projects', query],
    queryFn: ({ signal }) =>
      requestShowcaseApi<PaginatedApiResponse<ShowcaseProject>>(
        `${PROJECTS_API_PATH}?${toSearchParameters(query)}`,
        { signal }
      ),
  });

/** Other projects, for the "more projects" section. */
export const useGetOtherShowcaseProjects = (query: {
  excludeId: string;
  limit?: number;
}) =>
  useQuery({
    queryKey: [SHOWCASE_QUERY_KEY, 'other-projects', query],
    queryFn: ({ signal }) =>
      requestShowcaseApi<ApiSuccessResponse<ShowcaseProject[]>>(
        `${PROJECTS_API_PATH}/others?${new URLSearchParams({
          excludeId: query.excludeId,
          ...(query.limit ? { limit: String(query.limit) } : {}),
        })}`,
        { signal }
      ),
    enabled: Boolean(query.excludeId),
  });

export type UpdateShowcaseProjectInput = {
  projectId: string;
  name?: string;
  url?: string;
  /** Empty removes the repository */
  githubUrl?: string;
  tagline?: string;
  useCases?: string[];
};

/** Owner only: edits a project. */
export const useUpdateShowcaseProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { signal: 'showcase_project_updated' },
    mutationFn: ({ projectId, ...update }: UpdateShowcaseProjectInput) =>
      requestShowcaseApi<ApiSuccessResponse<ShowcaseProject>>(
        `${PROJECTS_API_PATH}/${projectId}`,
        { method: 'PATCH', body: JSON.stringify(update) }
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [SHOWCASE_QUERY_KEY] }),
  });
};

/** Owner only: deletes a project. */
export const useDeleteShowcaseProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { signal: 'showcase_project_deleted' },
    mutationFn: (projectId: string) =>
      requestShowcaseApi<ApiSuccessResponse<{ success: boolean }>>(
        `${PROJECTS_API_PATH}/${projectId}`,
        { method: 'DELETE' }
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [SHOWCASE_QUERY_KEY] }),
  });
};

/** Toggles the signed-in user's vote on a project. */
export const useToggleShowcaseVote = () =>
  useMutation({
    meta: { signal: 'showcase_project_voted' },
    mutationFn: ({
      projectId,
      direction,
    }: {
      projectId: string;
      direction: 'up' | 'down';
    }) =>
      requestShowcaseApi<ApiSuccessResponse<VoteResult>>(
        `${PROJECTS_API_PATH}/${projectId}/vote`,
        { method: 'POST', body: JSON.stringify({ direction }) }
      ),
  });
