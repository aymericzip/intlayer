import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type {
  AddGlossaryTermBody,
  AddGlossaryTermResult,
  DeleteGlossaryTermParams,
  DeleteGlossaryTermResult,
  GetGlossaryResult,
  GlossaryRoutes,
  glossaryContract,
  UpdateGlossaryTermBody,
  UpdateGlossaryTermParams,
  UpdateGlossaryTermResult,
} from '@intlayer/backend-contract/glossary';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';

/** Prefix of the routes, checked against the backend contract. */
const glossaryGroup = {
  prefix: '/api/glossary',
} as const satisfies Pick<typeof glossaryContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const glossaryEndpoints = {
  getGlossary: { method: 'GET', path: '/' },
  addGlossaryTerm: { method: 'POST', path: '/' },
  updateGlossaryTerm: { method: 'PUT', path: '/:termId' },
  deleteGlossaryTerm: { method: 'DELETE', path: '/:termId' },
} as const satisfies RouteEndpoints<GlossaryRoutes>;

export const getGlossaryAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /** Lists the terms of the configuration, then those added in Studio. */
  const getGlossary = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetGlossaryResult>(
      buildRouteURL(backendURL, glossaryGroup, glossaryEndpoints.getGlossary),
      authAPIOptions,
      otherOptions,
      { cache: 'no-store' }
    );

  /**
   * Adds a term to the glossary of the project.
   * @param term - Term, with its translations.
   */
  const addGlossaryTerm = async (
    term: AddGlossaryTermBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<AddGlossaryTermResult>(
      buildRouteURL(
        backendURL,
        glossaryGroup,
        glossaryEndpoints.addGlossaryTerm
      ),
      authAPIOptions,
      otherOptions,
      { method: glossaryEndpoints.addGlossaryTerm.method, body: term }
    );

  /**
   * Updates a term added in Studio.
   * @param termId - Id of the term.
   * @param term - Fields and translations to change.
   */
  const updateGlossaryTerm = async (
    termId: UpdateGlossaryTermParams['termId'],
    term: UpdateGlossaryTermBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateGlossaryTermResult>(
      buildRouteURL(
        backendURL,
        glossaryGroup,
        glossaryEndpoints.updateGlossaryTerm,
        { termId }
      ),
      authAPIOptions,
      otherOptions,
      { method: glossaryEndpoints.updateGlossaryTerm.method, body: term }
    );

  /**
   * Deletes a term added in Studio.
   * @param termId - Id of the term.
   */
  const deleteGlossaryTerm = async (
    termId: DeleteGlossaryTermParams['termId'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteGlossaryTermResult>(
      buildRouteURL(
        backendURL,
        glossaryGroup,
        glossaryEndpoints.deleteGlossaryTerm,
        { termId }
      ),
      authAPIOptions,
      otherOptions,
      { method: glossaryEndpoints.deleteGlossaryTerm.method }
    );

  return {
    getGlossary,
    addGlossaryTerm,
    updateGlossaryTerm,
    deleteGlossaryTerm,
  };
};

/**
 * Authenticated `glossary` endpoint bound to an Intlayer Studio authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const glossaryEndpoint = createEndpoint(getGlossaryAPI);
