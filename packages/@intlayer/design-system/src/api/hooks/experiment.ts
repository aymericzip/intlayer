'use client';

import type {
  AddExperimentBody,
  DeleteExperimentParams,
  DeleteExperimentResultsParams,
  DuplicateExperimentParams,
  GetExperimentParams,
  PreflightExperimentBody,
  PromoteExperimentBody,
  PromoteExperimentParams,
  TransitionExperimentParams,
  UpdateExperimentBody,
  UpdateExperimentParams,
} from '@intlayer/backend-contract/experiment';
import { useMutation } from '@tanstack/react-query';
import { useSession } from '../useAuth/useSession';
import { useExperimentAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/** Root of every experiment query key. */
const EXPERIMENT_QUERY_KEY = 'experiments';

/** Mutation metadata refreshing every experiment query (and the flags they drive). */
const invalidateExperimentQueries = {
  invalidateQueries: [[EXPERIMENT_QUERY_KEY], ['flags']],
};

/** Key scoped to the project and the environment of the session. */
const useExperimentScope = () => {
  const { session } = useSession();

  return [
    EXPERIMENT_QUERY_KEY,
    session?.project?.id ?? null,
    session?.environment?.id ?? null,
  ] as const;
};

/** Experiments of the session environment. */
export const useGetExperiments = (options?: AppQueryOptions) => {
  const experimentAPI = useExperimentAPI();
  const scope = useExperimentScope();

  return useAppQuery({
    queryKey: [...scope, 'list'],
    queryFn: ({ signal }) => experimentAPI.getExperiments({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/** One experiment of the session environment. */
export const useGetExperiment = (
  experimentKey: GetExperimentParams['experimentKey'],
  options?: AppQueryOptions
) => {
  const experimentAPI = useExperimentAPI();
  const scope = useExperimentScope();

  return useAppQuery({
    queryKey: [...scope, 'detail', experimentKey],
    queryFn: ({ signal }) =>
      experimentAPI.getExperiment(experimentKey, { signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/** Results of an experiment, recomputed by the backend every 5 minutes. */
export const useGetExperimentStats = (
  experimentKey: GetExperimentParams['experimentKey'],
  options?: AppQueryOptions
) => {
  const experimentAPI = useExperimentAPI();
  const scope = useExperimentScope();

  return useAppQuery({
    queryKey: [...scope, 'results', experimentKey],
    queryFn: ({ signal }) =>
      experimentAPI.getExperimentResults(experimentKey, { signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};

/** History of an experiment. */
export const useGetExperimentHistory = (
  experimentKey: GetExperimentParams['experimentKey'],
  options?: AppQueryOptions
) => {
  const experimentAPI = useExperimentAPI();
  const scope = useExperimentScope();

  return useAppQuery({
    queryKey: [...scope, 'history', experimentKey],
    queryFn: ({ signal }) =>
      experimentAPI.getExperimentHistory(experimentKey, { signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/** Creates an experiment as a draft. */
export const useAddExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'add'],
    mutationFn: (body: AddExperimentBody) => experimentAPI.addExperiment(body),
    meta: { ...invalidateExperimentQueries, signal: 'experiment_created' },
  });
};

/** Updates an experiment. */
export const useUpdateExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'update'],
    mutationFn: ({
      experimentKey,
      ...body
    }: UpdateExperimentParams & UpdateExperimentBody) =>
      experimentAPI.updateExperiment(experimentKey, body),
    meta: invalidateExperimentQueries,
  });
};

/** Deletes a draft or archived experiment. */
export const useDeleteExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'delete'],
    mutationFn: (experimentKey: DeleteExperimentParams['experimentKey']) =>
      experimentAPI.deleteExperiment(experimentKey),
    meta: { ...invalidateExperimentQueries, signal: 'experiment_deleted' },
  });
};

/** Permanently deletes the results of an experiment, which is kept. */
export const useDeleteExperimentResults = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'delete-results'],
    mutationFn: (
      experimentKey: DeleteExperimentResultsParams['experimentKey']
    ) => experimentAPI.deleteExperimentResults(experimentKey),
    meta: {
      signal: 'experiment_results_deleted',
      // The signals show the experiments that counted them
      invalidateQueries: [[EXPERIMENT_QUERY_KEY], ['analytics', 'report']],
    },
  });
};

/** Starts, pauses, resumes, completes or archives an experiment. */
export const useTransitionExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'transition'],
    mutationFn: (params: TransitionExperimentParams) =>
      experimentAPI.transitionExperiment(params),
    meta: invalidateExperimentQueries,
  });
};

/** Duplicates an experiment as a draft. */
export const useDuplicateExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'duplicate'],
    mutationFn: (experimentKey: DuplicateExperimentParams['experimentKey']) =>
      experimentAPI.duplicateExperiment(experimentKey),
    meta: { ...invalidateExperimentQueries, signal: 'experiment_duplicated' },
  });
};

/** Checks an experiment before its launch. */
export const usePreflightExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'preflight'],
    mutationFn: (body: PreflightExperimentBody) =>
      experimentAPI.preflightExperiment(body),
  });
};

/** Promotes the winner: live (flag value) then content (default entry). */
export const usePromoteExperiment = () => {
  const experimentAPI = useExperimentAPI();

  return useMutation({
    mutationKey: [EXPERIMENT_QUERY_KEY, 'promote'],
    mutationFn: ({
      experimentKey,
      ...body
    }: PromoteExperimentParams & PromoteExperimentBody) =>
      experimentAPI.promoteExperiment(experimentKey, body),
    meta: { ...invalidateExperimentQueries, signal: 'experiment_promoted' },
  });
};
