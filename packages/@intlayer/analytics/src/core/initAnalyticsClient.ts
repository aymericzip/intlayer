import { analytics, auth, log } from '@intlayer/config/built';
import {
  getBrowserVisitorId,
  getExperimentParticipations,
} from '@intlayer/core/flags';
import { getDeviceSignature } from '../utils/deviceSignature';
import {
  type AnalyticsClient,
  createAnalyticsClient,
  DEFAULT_FLUSH_INTERVAL,
  DEFAULT_MAX_BUFFER_SIZE,
  DEFAULT_SAMPLE_RATE,
} from './AnalyticsClient';
import { createCrossDomainSession } from './crossDomainSession';
import {
  decrementAnalyticsClientRefCount,
  getGlobalAnalyticsClient,
  incrementAnalyticsClientRefCount,
  setGlobalAnalyticsClient,
} from './globalManager';

/** Options of {@link initAnalyticsClient}. */
export type InitAnalyticsClientOptions = {
  isCookieEnabled?: boolean;
};

/**
 * Initializes the Intlayer analytics client singleton.
 *
 * Behavior comes from the `analytics` config block (`flushInterval`,
 * `sampleRate`); attribution reuses the existing `auth` config
 * (`auth.backendURL` for the endpoint, `auth.clientId` for the project).
 *
 * Safe to call multiple times: returns the existing client and increments a
 * `window`-shared reference count so nested providers (or duplicated module
 * instances) don't stop the client prematurely.
 *
 * @param options.isCookieEnabled - Cookie option of the provider: `false`
 *   keeps `analytics.deviceSignature` and `analytics.crossDomain` off.
 * @returns The started analytics client singleton.
 */
export const initAnalyticsClient = ({
  isCookieEnabled = true,
}: InitAnalyticsClientOptions = {}): AnalyticsClient => {
  incrementAnalyticsClientRefCount();

  const existing = getGlobalAnalyticsClient();
  if (existing) {
    existing.setCookieEnabled(isCookieEnabled);
    return existing;
  }

  const client = createAnalyticsClient({
    backendURL: auth?.backendURL ?? '',
    clientId: auth?.clientId,
    log,
    flushInterval: analytics?.flushInterval ?? DEFAULT_FLUSH_INTERVAL,
    maxBufferSize: DEFAULT_MAX_BUFFER_SIZE,
    sampleRate: analytics?.sampleRate ?? DEFAULT_SAMPLE_RATE,
    // An expression too: dropped from the build unless the option is on
    getDeviceSignature:
      process.env.INTLAYER_DEVICE_SIGNATURE !== 'false' &&
      analytics?.deviceSignature
        ? getDeviceSignature
        : undefined,
    crossDomainSession:
      process.env.INTLAYER_CROSS_DOMAIN !== 'false' && analytics?.crossDomain
        ? createCrossDomainSession()
        : undefined,
    isCookieEnabled,
    // An expression, so a build without experiments drops the flag reader
    getExperiments:
      process.env.INTLAYER_FLAG_RULES === 'false'
        ? undefined
        : (locale) => getExperimentParticipations({ locale }),
    getVisitorId:
      process.env.INTLAYER_FLAG_RULES === 'false'
        ? undefined
        : getBrowserVisitorId,
  });

  setGlobalAnalyticsClient(client);
  client.start();

  return client;
};

/**
 * Decrements the shared reference count and stops the global analytics client
 * only when the last provider unmounts (flushing any remaining events).
 *
 * Callers must pair each `stopAnalyticsClient` with a prior
 * `initAnalyticsClient` — never call it when init was skipped or cancelled.
 */
export const stopAnalyticsClient = (): void => {
  if (decrementAnalyticsClientRefCount() > 0) return;

  const client = getGlobalAnalyticsClient();
  client?.stop();
  setGlobalAnalyticsClient(null);
};
