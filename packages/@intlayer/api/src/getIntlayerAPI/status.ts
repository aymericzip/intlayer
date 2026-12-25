import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type {
  DemoRoutes,
  demoContract,
  GetDemoSessionResult,
} from '@intlayer/backend-contract/demo';
import type {
  GetInstanceServicesResult,
  InstanceRoutes,
  instanceContract,
} from '@intlayer/backend-contract/instance';
import type {
  GetSetupStatusResult,
  UserRoutes,
  userContract,
} from '@intlayer/backend-contract/user';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';

/** Result of the demo-session bootstrap endpoint. */
export type { GetDemoSessionResult };

/** Routes used here, checked against the backend contract. */
const userGroup = {
  prefix: '/api/user',
} as const satisfies Pick<typeof userContract, 'prefix'>;
const setupStatusEndpoint = {
  method: 'GET',
  path: '/setup',
} as const satisfies Pick<UserRoutes['getSetupStatus'], 'method' | 'path'>;
const demoGroup = {
  prefix: '/api/demo',
} as const satisfies Pick<typeof demoContract, 'prefix'>;
const demoEndpoints = {
  getDemoSession: { method: 'GET', path: '/session' },
} as const satisfies RouteEndpoints<DemoRoutes>;
const instanceGroup = {
  prefix: '/api/instance',
} as const satisfies Pick<typeof instanceContract, 'prefix'>;
const instanceEndpoints = {
  getInstanceServices: { method: 'GET', path: '/services' },
} as const satisfies RouteEndpoints<InstanceRoutes>;

/**
 * Instance/entry status endpoints. These back the decisions made when an
 * unauthenticated visitor reaches the app root:
 * - `getSetupStatus` — on a self-hosted instance, whether the first
 *   super-admin still needs to be created.
 * - `getDemoSession` — on the hosted cloud, signs the visitor into the shared
 *   read-only demo account (the backend sets the session cookie on the
 *   response).
 *
 * `getInstanceServices` tells a signed-in user which optional services
 * (Redis, S3) a self-hosted instance runs without.
 */
export const getStatusAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /**
   * Reports whether the instance still needs its initial setup (creation of
   * the first super-admin). Only ever `true` on a self-hosted deployment with
   * an empty users collection. Public endpoint — no authentication required.
   * @returns `{ isSetupRequired: boolean }`.
   */
  const getSetupStatus = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetSetupStatusResult>(
      buildRouteURL(backendURL, userGroup, setupStatusEndpoint),
      authAPIOptions,
      otherOptions,
      {
        cache: 'no-store',
      }
    );

  /**
   * Signs the current browser into the shared demo account. The backend
   * responds with a `Set-Cookie` header establishing the demo session, so this
   * must run with credentials included (the default in the fetcher).
   * @returns `{ ok: boolean }`.
   */
  const getDemoSession = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetDemoSessionResult>(
      buildRouteURL(backendURL, demoGroup, demoEndpoints.getDemoSession),
      authAPIOptions,
      otherOptions,
      {
        cache: 'no-store',
      }
    );

  /**
   * Connection state of the optional services of a self-hosted instance. The
   * route does not exist on the hosted cloud.
   * @returns The state of `redis` and `s3`.
   */
  const getInstanceServices = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetInstanceServicesResult>(
      buildRouteURL(
        backendURL,
        instanceGroup,
        instanceEndpoints.getInstanceServices
      ),
      authAPIOptions,
      otherOptions,
      {
        cache: 'no-store',
      }
    );

  return {
    getSetupStatus,
    getDemoSession,
    getInstanceServices,
  };
};

/**
 * Instance status endpoints bound to an Intlayer Studio authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const statusEndpoint = createEndpoint(getStatusAPI);
