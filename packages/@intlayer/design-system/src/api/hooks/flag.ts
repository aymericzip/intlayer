'use client';

import type {
  CreateContentFlagBody,
  DeleteFlagParams,
  UpdateFlagRulesBody,
  UpdateFlagRulesParams,
  UpdateFlagValueBody,
  UpdateFlagValueParams,
} from '@intlayer/backend-contract/flag';
import { useMutation } from '@tanstack/react-query';
import { useSession } from '../useAuth/useSession';
import { useFlagAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/** Root of every feature flag query key. */
const FLAG_QUERY_KEY = 'flags';

/** Mutation metadata refreshing every flag query. */
const invalidateFlagQueries = { invalidateQueries: [[FLAG_QUERY_KEY]] };

/**
 * Feature flags of the session environment. The key holds the project and
 * the environment: switching either one reads fresh values.
 */
export const useGetFlags = (options?: AppQueryOptions) => {
  const flagAPI = useFlagAPI();
  const { session } = useSession();

  return useAppQuery({
    queryKey: [
      FLAG_QUERY_KEY,
      session?.project?.id ?? null,
      session?.environment?.id ?? null,
    ],
    queryFn: ({ signal }) => flagAPI.getFlags({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/** Changes the value of a feature flag; `intlayer live` receives it. */
export const useUpdateFlagValue = () => {
  const flagAPI = useFlagAPI();

  return useMutation({
    mutationKey: [FLAG_QUERY_KEY, 'updateValue'],
    mutationFn: ({
      flagKey,
      value,
    }: UpdateFlagValueParams & UpdateFlagValueBody) =>
      flagAPI.updateFlagValue(flagKey, { value }),
    meta: { ...invalidateFlagQueries, signal: 'flag_value_updated' },
  });
};

/** Replaces the targeting and rollout rules of a flag. */
export const useUpdateFlagRules = () => {
  const flagAPI = useFlagAPI();

  return useMutation({
    mutationKey: [FLAG_QUERY_KEY, 'updateRules'],
    mutationFn: ({
      flagKey,
      rules,
    }: UpdateFlagRulesParams & UpdateFlagRulesBody) =>
      flagAPI.updateFlagRules(flagKey, { rules }),
    meta: { ...invalidateFlagQueries, signal: 'flag_rules_updated' },
  });
};

/** Makes the variants of a dictionary or a table follow a (content) flag. */
export const useCreateContentFlag = () => {
  const flagAPI = useFlagAPI();

  return useMutation({
    mutationKey: [FLAG_QUERY_KEY, 'createContent'],
    mutationFn: (body: CreateContentFlagBody) =>
      flagAPI.createContentFlag(body),
    meta: { ...invalidateFlagQueries, signal: 'flag_created' },
  });
};

/** Deletes a feature flag, typically one gone from the configuration. */
export const useDeleteFlag = () => {
  const flagAPI = useFlagAPI();

  return useMutation({
    mutationKey: [FLAG_QUERY_KEY, 'delete'],
    mutationFn: (flagKey: DeleteFlagParams['flagKey']) =>
      flagAPI.deleteFlag(flagKey),
    meta: { ...invalidateFlagQueries, signal: 'flag_deleted' },
  });
};
