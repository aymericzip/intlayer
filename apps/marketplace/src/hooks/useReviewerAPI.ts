import { useUser } from '@intlayer/design-system/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateMissionBody,
  EstimateMissionBody,
  GetMarketplaceQuery,
  MarketplaceFilters,
  MissionEstimate,
  PaginatedResponse,
  PriceDistributionData,
  RegisterReviewerBody,
  ResponseData,
  ReviewerMessageAPI,
  ReviewerPictureKind,
  ReviewerProfileAPI,
  ReviewerReviewAPI,
  ReviewerStatus,
  SubmitReviewBody,
  TranslationMissionAPI,
  UpdateMissionStatusBody,
  UpdateReviewerBody,
} from '#/types/reviewer';

/** Options shared by the queries. */
export type ReviewerQueryOptions = {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number | false;
};

type Pagination = { page?: number; pageSize?: number };

type QueryValue = string | number | boolean | string[] | undefined;

/** Same-origin API of the marketplace (`src/routes/api`). */
const buildApiPath = (
  path: string,
  query: Record<string, QueryValue> = {}
): string => {
  const searchParams = new URLSearchParams();

  for (const [name, value] of Object.entries(query)) {
    if (value === undefined) continue;

    for (const item of Array.isArray(value) ? value : [value]) {
      searchParams.append(name, String(item));
    }
  }

  const search = searchParams.toString();

  return `/api${path}${search ? `?${search}` : ''}`;
};

/**
 * Calls the marketplace API with the visitor's cookies.
 *
 * @throws With the API's message when the request fails.
 */
const requestApi = async <Result>(
  path: string,
  { json, ...init }: RequestInit & { json?: unknown } = {}
): Promise<Result> => {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    ...(json !== undefined && {
      body: JSON.stringify(json),
      headers: { 'content-type': 'application/json', ...init.headers },
    }),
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

/** Gates a query on the signed-in user, when it needs one. */
const useUserGate = (
  options: ReviewerQueryOptions | undefined,
  enabled = true
): boolean => {
  const { isAuthenticated } = useUser();

  return isAuthenticated && enabled && (options?.enabled ?? true);
};

// ── Marketplace ──────────────────────────────────────────────────────────────

export const useGetReviewerMarketplace = (
  query: GetMarketplaceQuery = {},
  options?: ReviewerQueryOptions
) =>
  useQuery({
    queryKey: ['reviewer', 'marketplace', query],
    queryFn: ({ signal }) =>
      requestApi<PaginatedResponse<ReviewerProfileAPI>>(
        buildApiPath('/reviewers', query),
        { signal }
      ),
    ...options,
  });

export const useGetReviewerPriceDistribution = (
  filters: MarketplaceFilters = {},
  options?: ReviewerQueryOptions
) =>
  useQuery({
    queryKey: ['reviewer', 'marketplace', 'price-distribution', filters],
    queryFn: ({ signal }) =>
      requestApi<ResponseData<PriceDistributionData>>(
        buildApiPath('/reviewers/price-distribution', filters),
        { signal }
      ),
    ...options,
  });

export const useGetReviewerById = (
  reviewerId: string | undefined,
  options?: ReviewerQueryOptions
) =>
  useQuery({
    queryKey: ['reviewer', reviewerId],
    queryFn: ({ signal }) =>
      requestApi<ResponseData<ReviewerProfileAPI>>(
        buildApiPath(`/reviewers/${reviewerId}`),
        { signal }
      ),
    ...options,
    enabled: Boolean(reviewerId) && (options?.enabled ?? true),
  });

export const useGetReviewerReviews = (
  reviewerId: string | undefined,
  pagination?: Pagination,
  options?: ReviewerQueryOptions
) =>
  useQuery({
    queryKey: ['reviewer', reviewerId, 'reviews', pagination],
    queryFn: ({ signal }) =>
      requestApi<PaginatedResponse<ReviewerReviewAPI>>(
        buildApiPath(`/reviewers/${reviewerId}/reviews`, pagination),
        { signal }
      ),
    ...options,
    enabled: Boolean(reviewerId) && (options?.enabled ?? true),
  });

export const useContactReviewer = () =>
  useMutation({
    mutationKey: ['reviewer', 'contact'],
    meta: { signal: 'reviewer_contacted' },
    mutationFn: ({
      reviewerId,
      message,
    }: {
      reviewerId: string;
      message: string;
    }) =>
      requestApi<ResponseData<null>>(
        buildApiPath(`/reviewers/${reviewerId}/contact`),
        { method: 'POST', json: { message } }
      ),
  });

// ── Own reviewer profile ─────────────────────────────────────────────────────

export const useGetMyReviewerProfile = (options?: ReviewerQueryOptions) => {
  const enabled = useUserGate(options);

  return useQuery({
    queryKey: ['reviewer', 'me'],
    queryFn: ({ signal }) =>
      requestApi<ResponseData<ReviewerProfileAPI | null>>(
        buildApiPath('/reviewers/me'),
        { signal }
      ),
    ...options,
    enabled,
  });
};

export const useRegisterAsReviewer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'register'],
    meta: { signal: 'reviewer_registered' },
    mutationFn: (body: RegisterReviewerBody) =>
      requestApi<ResponseData<ReviewerProfileAPI>>(buildApiPath('/reviewers'), {
        method: 'POST',
        json: body,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviewer', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['reviewer', 'marketplace'] });
    },
  });
};

export const useUpdateReviewerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'update'],
    meta: { signal: 'reviewer_profile_updated' },
    mutationFn: (body: UpdateReviewerBody) =>
      requestApi<ResponseData<ReviewerProfileAPI>>(
        buildApiPath('/reviewers/me'),
        { method: 'PUT', json: body }
      ),
    onSuccess: () => {
      // The profile is also read by its public page and the listing
      queryClient.invalidateQueries({ queryKey: ['reviewer'] });
    },
  });
};

export const useDeleteReviewerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'delete'],
    meta: { signal: 'reviewer_profile_deleted' },
    mutationFn: () =>
      requestApi<ResponseData<null>>(buildApiPath('/reviewers/me'), {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviewer', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['reviewer', 'marketplace'] });
    },
  });
};

const useUploadReviewerPicture = (kind: ReviewerPictureKind) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'picture', kind],
    mutationFn: (file: File) =>
      requestApi<ResponseData<ReviewerProfileAPI>>(
        buildApiPath(`/reviewers/me/picture/${kind}`),
        {
          method: 'POST',
          headers: { 'content-type': file.type || 'image/jpeg' },
          body: file,
        }
      ),
    onSuccess: () => {
      // The profile is also read by its public page and the listing
      queryClient.invalidateQueries({ queryKey: ['reviewer'] });
    },
  });
};

export const useUploadReviewerMainPicture = () =>
  useUploadReviewerPicture('main');

export const useUploadReviewerCoverPicture = () =>
  useUploadReviewerPicture('cover');

// ── Missions ─────────────────────────────────────────────────────────────────

export const useEstimateMission = () =>
  useMutation({
    mutationKey: ['reviewer', 'mission', 'estimate'],
    mutationFn: (body: EstimateMissionBody) =>
      requestApi<ResponseData<MissionEstimate>>(
        buildApiPath('/missions/estimate'),
        { method: 'POST', json: body }
      ),
  });

export const useCreateMission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'mission', 'create'],
    meta: { signal: 'mission_booked' },
    mutationFn: (body: CreateMissionBody) =>
      requestApi<ResponseData<TranslationMissionAPI>>(
        buildApiPath('/missions'),
        { method: 'POST', json: body }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviewer', 'missions'] });
    },
  });
};

export const useGetMyMissions = (
  query?: Pagination & { role?: 'client' | 'reviewer' },
  options?: ReviewerQueryOptions
) => {
  const enabled = useUserGate(options);

  return useQuery({
    queryKey: ['reviewer', 'missions', query],
    queryFn: ({ signal }) =>
      requestApi<PaginatedResponse<TranslationMissionAPI>>(
        buildApiPath('/missions', query),
        { signal }
      ),
    ...options,
    enabled,
  });
};

export const useGetMissionById = (
  missionId: string | undefined,
  options?: ReviewerQueryOptions
) => {
  const enabled = useUserGate(options, Boolean(missionId));

  return useQuery({
    queryKey: ['reviewer', 'mission', missionId],
    queryFn: ({ signal }) =>
      requestApi<ResponseData<TranslationMissionAPI>>(
        buildApiPath(`/missions/${missionId}`),
        { signal }
      ),
    ...options,
    enabled,
  });
};

export const useUpdateMissionStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'mission', 'status'],
    meta: { signal: 'mission_status_updated' },
    mutationFn: ({
      missionId,
      body,
    }: {
      missionId: string;
      body: UpdateMissionStatusBody;
    }) =>
      requestApi<ResponseData<TranslationMissionAPI>>(
        buildApiPath(`/missions/${missionId}/status`),
        { method: 'PUT', json: body }
      ),
    onSuccess: (_data, { missionId }) => {
      queryClient.invalidateQueries({
        queryKey: ['reviewer', 'mission', missionId],
      });
      queryClient.invalidateQueries({ queryKey: ['reviewer', 'missions'] });
    },
  });
};

export const useSubmitReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'review'],
    meta: { signal: 'mission_reviewed' },
    mutationFn: ({
      missionId,
      body,
    }: {
      missionId: string;
      body: SubmitReviewBody;
    }) =>
      requestApi<ResponseData<ReviewerReviewAPI>>(
        buildApiPath(`/missions/${missionId}/review`),
        { method: 'POST', json: body }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviewer'] });
    },
  });
};

// ── Mission chat ─────────────────────────────────────────────────────────────

/** URL of the server-sent events of a mission chat. */
export const getChatStreamUrl = (missionId: string): string =>
  buildApiPath(`/missions/${missionId}/chat/stream`);

export const useGetChatHistory = (
  missionId: string | undefined,
  options?: ReviewerQueryOptions
) => {
  const enabled = useUserGate(options, Boolean(missionId));

  return useQuery({
    queryKey: ['reviewer', 'mission', missionId, 'chat'],
    queryFn: ({ signal }) =>
      requestApi<ResponseData<ReviewerMessageAPI[]>>(
        buildApiPath(`/missions/${missionId}/chat`),
        { signal }
      ),
    ...options,
    enabled,
  });
};

export const useSendReviewerMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['reviewer', 'chat', 'send'],
    meta: { signal: 'mission_message_sent' },
    mutationFn: ({
      missionId,
      content,
    }: {
      missionId: string;
      content: string;
    }) =>
      requestApi<ResponseData<ReviewerMessageAPI>>(
        buildApiPath(`/missions/${missionId}/chat`),
        { method: 'POST', json: { content } }
      ),
    onSuccess: (_data, { missionId }) => {
      queryClient.invalidateQueries({
        queryKey: ['reviewer', 'mission', missionId, 'chat'],
      });
    },
  });
};

// ── Admin ────────────────────────────────────────────────────────────────────

export const useGetAdminReviewers = (
  query: Pagination & { status?: ReviewerStatus } = {},
  options?: ReviewerQueryOptions
) => {
  const enabled = useUserGate(options);

  return useQuery({
    queryKey: ['admin', 'reviewers', query],
    queryFn: ({ signal }) =>
      requestApi<PaginatedResponse<ReviewerProfileAPI>>(
        buildApiPath('/admin/reviewers', query),
        { signal }
      ),
    ...options,
    enabled,
  });
};

export const useValidateReviewerProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['admin', 'reviewer', 'validate'],
    mutationFn: (reviewerId: string) =>
      requestApi<ResponseData<ReviewerProfileAPI>>(
        buildApiPath(`/reviewers/${reviewerId}/validate`),
        { method: 'PUT' }
      ),
    onSuccess: (_data, reviewerId) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviewers'] });
      queryClient.invalidateQueries({ queryKey: ['reviewer', reviewerId] });
    },
  });
};
