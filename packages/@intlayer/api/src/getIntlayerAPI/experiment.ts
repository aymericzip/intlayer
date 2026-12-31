import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type {
  AddExperimentBody,
  AddExperimentResult,
  DeleteExperimentParams,
  DeleteExperimentResult,
  DeleteExperimentResultsParams,
  DeleteExperimentResultsResult,
  DuplicateExperimentParams,
  DuplicateExperimentResult,
  ExperimentRoutes,
  experimentContract,
  GetExperimentHistoryParams,
  GetExperimentHistoryResult,
  GetExperimentParams,
  GetExperimentResult,
  GetExperimentResultsParams,
  GetExperimentResultsResult,
  GetExperimentsResult,
  PreflightExperimentBody,
  PreflightExperimentResult,
  PromoteExperimentBody,
  PromoteExperimentParams,
  PromoteExperimentResult,
  TransitionExperimentParams,
  TransitionExperimentResult,
  UpdateExperimentBody,
  UpdateExperimentParams,
  UpdateExperimentResult,
} from '@intlayer/backend-contract/experiment';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';

/** Prefix of the routes, checked against the backend contract. */
const experimentGroup = {
  prefix: '/api/experiment',
} as const satisfies Pick<typeof experimentContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const experimentEndpoints = {
  getExperiments: { method: 'GET', path: '/' },
  getExperiment: { method: 'GET', path: '/:experimentKey' },
  addExperiment: { method: 'POST', path: '/' },
  updateExperiment: { method: 'PUT', path: '/:experimentKey' },
  deleteExperiment: { method: 'DELETE', path: '/:experimentKey' },
  transitionExperiment: { method: 'POST', path: '/:experimentKey/:transition' },
  duplicateExperiment: { method: 'POST', path: '/:experimentKey/duplicate' },
  getExperimentResults: { method: 'GET', path: '/:experimentKey/results' },
  deleteExperimentResults: {
    method: 'DELETE',
    path: '/:experimentKey/results',
  },
  getExperimentHistory: { method: 'GET', path: '/:experimentKey/history' },
  preflightExperiment: { method: 'POST', path: '/preflight' },
  promoteExperiment: { method: 'POST', path: '/:experimentKey/promote' },
} as const satisfies RouteEndpoints<ExperimentRoutes>;

export const getExperimentAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /** Lists the experiments of the selected environment. */
  const getExperiments = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetExperimentsResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.getExperiments
      ),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /** Reads an experiment. */
  const getExperiment = async (
    experimentKey: GetExperimentParams['experimentKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.getExperiment,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /** Creates an experiment as a draft. */
  const addExperiment = async (
    body: AddExperimentBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<AddExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.addExperiment
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.addExperiment.method, body }
    );

  /** Updates an experiment (arms and salt are frozen once running). */
  const updateExperiment = async (
    experimentKey: UpdateExperimentParams['experimentKey'],
    body: UpdateExperimentBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.updateExperiment,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.updateExperiment.method, body }
    );

  /** Deletes a draft or archived experiment. */
  const deleteExperiment = async (
    experimentKey: DeleteExperimentParams['experimentKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.deleteExperiment,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.deleteExperiment.method }
    );

  /**
   * Permanently deletes the results of an experiment, which is kept.
   * @param experimentKey - Key of the experiment.
   */
  const deleteExperimentResults = async (
    experimentKey: DeleteExperimentResultsParams['experimentKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteExperimentResultsResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.deleteExperimentResults,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.deleteExperimentResults.method }
    );

  /** Starts, pauses, resumes, completes or archives an experiment. */
  const transitionExperiment = async (
    params: TransitionExperimentParams,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<TransitionExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.transitionExperiment,
        params
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.transitionExperiment.method }
    );

  /** Duplicates an experiment as a draft. */
  const duplicateExperiment = async (
    experimentKey: DuplicateExperimentParams['experimentKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DuplicateExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.duplicateExperiment,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.duplicateExperiment.method }
    );

  /** Results of an experiment. */
  const getExperimentResults = async (
    experimentKey: GetExperimentResultsParams['experimentKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetExperimentResultsResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.getExperimentResults,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /** History of an experiment. */
  const getExperimentHistory = async (
    experimentKey: GetExperimentHistoryParams['experimentKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetExperimentHistoryResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.getExperimentHistory,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /** Checks an experiment before its launch. */
  const preflightExperiment = async (
    body: PreflightExperimentBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<PreflightExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.preflightExperiment
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.preflightExperiment.method, body }
    );

  /** Promotes the winner of an experiment. */
  const promoteExperiment = async (
    experimentKey: PromoteExperimentParams['experimentKey'],
    body: PromoteExperimentBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<PromoteExperimentResult>(
      buildRouteURL(
        backendURL,
        experimentGroup,
        experimentEndpoints.promoteExperiment,
        { experimentKey }
      ),
      authAPIOptions,
      otherOptions,
      { method: experimentEndpoints.promoteExperiment.method, body }
    );

  return {
    getExperiments,
    getExperiment,
    addExperiment,
    updateExperiment,
    deleteExperiment,
    deleteExperimentResults,
    transitionExperiment,
    duplicateExperiment,
    getExperimentResults,
    getExperimentHistory,
    preflightExperiment,
    promoteExperiment,
  };
};

/**
 * Authenticated `experiment` endpoint bound to an Intlayer Studio authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const experimentEndpoint = createEndpoint(getExperimentAPI);
