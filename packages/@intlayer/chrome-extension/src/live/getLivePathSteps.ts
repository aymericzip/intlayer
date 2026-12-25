import { isLocalURL } from '@intlayer/config/utils';
import type { PageLiveHealth } from './readLiveHealthInPage';

/** Result of a link, in the keys of `live-path.results`. */
export type LivePathResult =
  | 'checkReceived'
  | 'serverConnected'
  | 'noServer'
  | 'studioDisconnected'
  | 'otherServer'
  | 'outdatedServer'
  | 'applicationReachable'
  | 'applicationUnreachable'
  | 'readByServer'
  | 'notReadByServer'
  | 'pageConnected'
  | 'pageBlocked'
  | 'localUrl';

/** One link of the path of a change, from Studio to the page. */
export type LivePathStep = {
  link: 'studio' | 'application' | 'page';
  status: 'success' | 'warning' | 'error';
  result: LivePathResult;
};

export type LivePathObservation = {
  pageUrl: string;
  /** Id Studio sent to the live servers of the project. */
  checkId: string;
  /** Live servers connected to Studio for this project environment. */
  serverCount: number;
  answer: PageLiveHealth;
};

/** Studio → `intlayer live`. */
const getStudioStep = ({
  checkId,
  serverCount,
  answer: { health },
}: LivePathObservation): LivePathStep => {
  const link = 'studio';

  if (!health) {
    return serverCount > 0
      ? { link, status: 'success', result: 'serverConnected' }
      : { link, status: 'error', result: 'noServer' };
  }
  if (health.isStudioConnected === undefined) {
    return { link, status: 'warning', result: 'outdatedServer' };
  }
  if (health.lastCheckId === checkId) {
    return { link, status: 'success', result: 'checkReceived' };
  }

  return {
    link,
    status: 'error',
    result: health.isStudioConnected ? 'otherServer' : 'studioDisconnected',
  };
};

/** `intlayer live` → the server of the application. */
const getApplicationStep = ({
  answer: { health },
}: LivePathObservation): LivePathStep | null => {
  const link = 'application';

  if (health?.mode === 'proxy') {
    return health.isApplicationReachable
      ? { link, status: 'success', result: 'applicationReachable' }
      : { link, status: 'error', result: 'applicationUnreachable' };
  }
  if (health?.mode === 'standalone') {
    // Static sites and single-page apps never read it: not an error
    return health.isReadByServer
      ? { link, status: 'success', result: 'readByServer' }
      : { link, status: 'warning', result: 'notReadByServer' };
  }

  return null;
};

/** `intlayer live` → the page. */
const getPageStep = ({
  pageUrl,
  answer: { health, liveUrl },
}: LivePathObservation): LivePathStep => {
  const link = 'page';

  if (health) return { link, status: 'success', result: 'pageConnected' };

  return {
    link,
    status: 'error',
    result:
      isLocalURL(liveUrl) && !isLocalURL(pageUrl) ? 'localUrl' : 'pageBlocked',
  };
};

/**
 * Tells which link of the path of a change is broken, for both setups of
 * `intlayer live`: in front of the application, or on its own port.
 */
export const getLivePathSteps = (
  observation: LivePathObservation
): LivePathStep[] =>
  [
    getStudioStep(observation),
    getApplicationStep(observation),
    getPageStep(observation),
  ].filter((step) => step !== null);
