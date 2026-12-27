import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type {
  DeletedItemRoutes,
  deletedItemContract,
  RestoreDeletedItemParams,
  RestoreDeletedItemResult,
} from '@intlayer/backend-contract/deletedItem';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';

/** Prefix of the routes, checked against the backend contract. */
const deletedItemGroup = {
  prefix: '/api/deleted-item',
} as const satisfies Pick<typeof deletedItemContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const deletedItemEndpoints = {
  restoreDeletedItem: { method: 'POST', path: '/:deletedItemId/restore' },
} as const satisfies RouteEndpoints<DeletedItemRoutes>;

export const getDeletedItemAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /**
   * Undoes a recent deletion.
   * @param deletedItemId - `undo.id` of the response to the deletion.
   */
  const restoreDeletedItem = async (
    deletedItemId: RestoreDeletedItemParams['deletedItemId'],
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<RestoreDeletedItemResult>(
      buildRouteURL(
        backendURL,
        deletedItemGroup,
        deletedItemEndpoints.restoreDeletedItem,
        { deletedItemId }
      ),
      authAPIOptions,
      otherOptions,
      { method: deletedItemEndpoints.restoreDeletedItem.method }
    );

  return { restoreDeletedItem };
};

/**
 * Authenticated `deletedItem` endpoint bound to an Intlayer Studio
 * authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const deletedItemEndpoint = createEndpoint(getDeletedItemAPI);
