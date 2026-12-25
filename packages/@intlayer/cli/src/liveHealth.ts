import type { IncomingMessage } from 'node:http';
import { connect } from 'node:net';
import type { LiveHealth } from '@intlayer/core/live';

/** Longest wait for the application port. */
const APPLICATION_TIMEOUT_MS = 1_000;

export type LiveHealthMonitor = {
  setStudioConnected: (isConnected: boolean) => void;
  setLastCheckId: (checkId: string) => void;
  /** Records a request of a live route. */
  recordRequest: (request: Pick<IncomingMessage, 'headers'>) => void;
  getHealth: () => Promise<LiveHealth>;
};

/** Whether something listens on a local port. */
const isPortReachable = (port: number): Promise<boolean> =>
  new Promise((resolve) => {
    // Any address of `localhost`: some servers only listen on IPv6
    const socket = connect({ port, host: 'localhost' });
    const finish = (isReachable: boolean): void => {
      socket.destroy();
      resolve(isReachable);
    };

    socket.setTimeout(APPLICATION_TIMEOUT_MS, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });

/**
 * Follows the links of `intlayer live`: Studio, the application and its server.
 *
 * @param applicationPort - Port of the proxied application, if any.
 */
export const createLiveHealthMonitor = (
  applicationPort?: number
): LiveHealthMonitor => {
  let isStudioConnected = false;
  let lastCheckId: string | null = null;
  let isReadByServer = false;

  return {
    setStudioConnected: (isConnected) => {
      isStudioConnected = isConnected;
    },
    setLastCheckId: (checkId) => {
      lastCheckId = checkId;
    },
    recordRequest: ({ headers }) => {
      // Browsers always send one of them, server runtimes never do
      if (!headers.origin && !headers['sec-fetch-site']) isReadByServer = true;
    },
    getHealth: async () => ({
      status: 'ok',
      mode: applicationPort ? 'proxy' : 'standalone',
      isStudioConnected,
      lastCheckId,
      isApplicationReachable: applicationPort
        ? await isPortReachable(applicationPort)
        : null,
      isReadByServer,
    }),
  };
};
