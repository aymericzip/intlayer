import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type {
  CreateContentFlagBody,
  CreateContentFlagResult,
  DeleteFlagParams,
  DeleteFlagResult,
  FlagRoutes,
  flagContract,
  GetFlagsResult,
  PushFlagDeclarationsBody,
  PushFlagDeclarationsResult,
  UpdateFlagRulesBody,
  UpdateFlagRulesParams,
  UpdateFlagRulesResult,
  UpdateFlagValueBody,
  UpdateFlagValueParams,
  UpdateFlagValueResult,
} from '@intlayer/backend-contract/flag';
import { editor } from '@intlayer/config/built';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';

/** Prefix of the routes, checked against the backend contract. */
const flagGroup = {
  prefix: '/api/flag',
} as const satisfies Pick<typeof flagContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const flagEndpoints = {
  getFlags: { method: 'GET', path: '/' },
  pushFlagDeclarations: { method: 'PUT', path: '/declarations' },
  updateFlagValue: { method: 'PUT', path: '/:flagKey/value' },
  updateFlagRules: { method: 'PUT', path: '/:flagKey/rules' },
  createContentFlag: { method: 'POST', path: '/content' },
  deleteFlag: { method: 'DELETE', path: '/:flagKey' },
} as const satisfies RouteEndpoints<FlagRoutes>;

export const getFlagAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL =
    intlayerConfig?.editor?.backendURL ?? editor.backendURL ?? BACKEND_URL;

  /**
   * Lists the feature flags of the selected environment.
   */
  const getFlags = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetFlagsResult>(
      buildRouteURL(backendURL, flagGroup, flagEndpoints.getFlags),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /**
   * Synchronizes the flags declared in the configuration with the selected
   * environment (`intlayer config push`).
   * @param body - The `flags` of the configuration.
   */
  const pushFlagDeclarations = async (
    body: PushFlagDeclarationsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<PushFlagDeclarationsResult>(
      buildRouteURL(backendURL, flagGroup, flagEndpoints.pushFlagDeclarations),
      authAPIOptions,
      otherOptions,
      {
        method: flagEndpoints.pushFlagDeclarations.method,
        body,
      }
    );

  /**
   * Changes the value of a feature flag.
   * @param flagKey - Key of the flag.
   * @param body - New value.
   */
  const updateFlagValue = async (
    flagKey: UpdateFlagValueParams['flagKey'],
    body: UpdateFlagValueBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateFlagValueResult>(
      buildRouteURL(backendURL, flagGroup, flagEndpoints.updateFlagValue, {
        flagKey,
      }),
      authAPIOptions,
      otherOptions,
      {
        method: flagEndpoints.updateFlagValue.method,
        body,
      }
    );

  /**
   * Replaces the targeting and rollout rules of a feature flag.
   * @param flagKey - Key of the flag.
   * @param body - New rules.
   */
  const updateFlagRules = async (
    flagKey: UpdateFlagRulesParams['flagKey'],
    body: UpdateFlagRulesBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateFlagRulesResult>(
      buildRouteURL(backendURL, flagGroup, flagEndpoints.updateFlagRules, {
        flagKey,
      }),
      authAPIOptions,
      otherOptions,
      {
        method: flagEndpoints.updateFlagRules.method,
        body,
      }
    );

  /**
   * Creates the implicit flag driving the variants of a dictionary or table.
   * @param body - Target of the flag.
   */
  const createContentFlag = async (
    body: CreateContentFlagBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<CreateContentFlagResult>(
      buildRouteURL(backendURL, flagGroup, flagEndpoints.createContentFlag),
      authAPIOptions,
      otherOptions,
      {
        method: flagEndpoints.createContentFlag.method,
        body,
      }
    );

  /**
   * Deletes a feature flag.
   * @param flagKey - Key of the flag.
   */
  const deleteFlag = async (
    flagKey: DeleteFlagParams['flagKey'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteFlagResult>(
      buildRouteURL(backendURL, flagGroup, flagEndpoints.deleteFlag, {
        flagKey,
      }),
      authAPIOptions,
      otherOptions,
      {
        method: flagEndpoints.deleteFlag.method,
      }
    );

  return {
    getFlags,
    pushFlagDeclarations,
    updateFlagValue,
    updateFlagRules,
    createContentFlag,
    deleteFlag,
  };
};

/**
 * Authenticated `flag` endpoint bound to an Intlayer CMS authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const flagEndpoint = createEndpoint(getFlagAPI);
