/**
 * Browser analytics client with its settings passed explicitly, for runtimes
 * that serve modules without a bundler (the asset server of Remix 3): nothing
 * here reads `@intlayer/config/built` or the flag store of `@intlayer/core`.
 * The settings and the experiments come from the server.
 */
export {
  type AnalyticsClient,
  createAnalyticsClient,
  DEFAULT_FLUSH_INTERVAL,
  DEFAULT_MAX_BUFFER_SIZE,
  DEFAULT_SAMPLE_RATE,
  type PageViewInput,
  type TrackOptions,
} from './core/AnalyticsClient';
export {
  type CrossDomainSession,
  createCrossDomainSession,
} from './core/crossDomainSession';
export {
  decrementAnalyticsClientRefCount,
  getGlobalAnalyticsClient,
  incrementAnalyticsClientRefCount,
  setGlobalAnalyticsClient,
} from './core/globalManager';
export { type AnalyticsIdentity, identifyUser } from './core/identity';
export { getSessionId } from './core/session';
export type { AnalyticsClientConfig } from './core/types';
export { getDeviceSignature } from './utils/deviceSignature';
