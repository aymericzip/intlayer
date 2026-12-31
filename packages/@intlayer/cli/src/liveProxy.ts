import {
  type IncomingHttpHeaders,
  type IncomingMessage,
  request as httpRequest,
  type ServerResponse,
} from 'node:http';
import { connect, type Socket } from 'node:net';
import type { Duplex } from 'node:stream';
import { getLiveServerTiming, LIVE_ROUTE_PREFIX } from '@intlayer/core/live';

export type LiveProxyPorts = {
  /** Port the browser reaches (`3000` in `intlayer live 3000:4143`). */
  publicPort: number;
  /** Port the application listens on (`4143`). */
  applicationPort: number;
};

/**
 * Reads `<public>:<application>` (`3000:4143`).
 *
 * @returns The ports, or `undefined` when the value is not two ports.
 */
export const parseLiveProxyPorts = (
  value: string | undefined
): LiveProxyPorts | undefined => {
  const match = /^(\d{1,5}):(\d{1,5})$/.exec(value?.trim() ?? '');

  if (!match) return undefined;

  const publicPort = Number(match[1]);
  const applicationPort = Number(match[2]);
  const isValidPort = (port: number) => port > 0 && port <= 65_535;

  if (
    !isValidPort(publicPort) ||
    !isValidPort(applicationPort) ||
    publicPort === applicationPort
  ) {
    return undefined;
  }

  return { publicPort, applicationPort };
};

export type LiveSyncURLIssue = {
  level: 'error' | 'warn';
  message: string;
};

/** Hosts of this machine, where the port of the URL is the listening port. */
const isLocalHostname = (hostname: string): boolean =>
  ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(hostname) ||
  hostname.endsWith('.localhost');

/**
 * Checks that pages reach `intlayer live` with this `liveContent.url`.
 * - proxy mode: pages use their own origin, `liveContent.url` stays unset;
 * - own port: pages need its origin in `liveContent.url`.
 * A local `liveContent.url` (`http://localhost:4000`) on another port than the
 * one `intlayer live` listens on is an error.
 *
 * @returns The issue, or `undefined` when the setup matches.
 */
export const checkLiveSyncURL = (
  liveSyncURL: string | undefined,
  proxyPorts: LiveProxyPorts | undefined,
  liveSyncPort: number
): LiveSyncURLIssue | undefined => {
  const listenPort = proxyPorts?.publicPort ?? liveSyncPort;

  if (!liveSyncURL) {
    return proxyPorts
      ? undefined
      : {
          level: 'warn',
          message: `liveContent.url is not set: pages look for ${LIVE_ROUTE_PREFIX} on their own origin. Set liveContent.url to "http://localhost:${listenPort}", or start the proxy mode: intlayer live <public port>:<application port> --with '...'.`,
        };
  }

  let url: URL;

  try {
    url = new URL(liveSyncURL);
  } catch {
    return {
      level: 'error',
      message: `liveContent.url "${liveSyncURL}" is not an origin, such as http://localhost:${listenPort}.`,
    };
  }

  const urlPort = Number(url.port || (url.protocol === 'https:' ? 443 : 80));

  if (isLocalHostname(url.hostname) && urlPort !== listenPort) {
    return {
      level: 'error',
      message: proxyPorts
        ? `liveContent.url "${liveSyncURL}" does not match the public port ${listenPort}. Remove liveContent.url: with the proxy mode, pages use their own origin.`
        : `liveContent.url "${liveSyncURL}" does not match the port intlayer live listens on (${listenPort}, liveContent.port). Use the same port in both, or remove liveContent.port.`,
    };
  }

  return proxyPorts && !isLocalHostname(url.hostname)
    ? {
        level: 'warn',
        message: `liveContent.url is "${liveSyncURL}": pages reach ${liveSyncURL}${LIVE_ROUTE_PREFIX} instead of this proxy. Remove liveContent.url unless that origin serves this proxy.`,
      }
    : undefined;
};

/**
 * Removes the live prefix from a URL.
 *
 * @returns The URL of the live route, or `undefined` for an application URL.
 *
 * @example
 * getLiveRoutePath('/_intlayer/state'); // '/state'
 * getLiveRoutePath('/about'); // undefined
 */
export const getLiveRoutePath = (
  url: string | undefined
): string | undefined => {
  if (!url) return undefined;
  if (url === LIVE_ROUTE_PREFIX) return '/';

  return url.startsWith(`${LIVE_ROUTE_PREFIX}/`) ||
    url.startsWith(`${LIVE_ROUTE_PREFIX}?`)
    ? url.slice(LIVE_ROUTE_PREFIX.length) || '/'
    : undefined;
};

/** Headers of a request, with the address the visitor reached. */
export const getForwardedHeaders = (
  request: IncomingMessage
): IncomingHttpHeaders => {
  const remoteAddress = request.socket.remoteAddress ?? '';
  const forwardedFor = request.headers['x-forwarded-for'];
  const isEncrypted = Boolean(
    (request.socket as Socket & { encrypted?: boolean }).encrypted
  );

  return {
    ...request.headers,
    'x-forwarded-for': forwardedFor
      ? `${forwardedFor}, ${remoteAddress}`
      : remoteAddress,
    'x-forwarded-host':
      request.headers['x-forwarded-host'] ?? request.headers.host,
    'x-forwarded-proto':
      request.headers['x-forwarded-proto'] ?? (isEncrypted ? 'https' : 'http'),
  };
};

/**
 * Internal headers of the Next.js middleware, sent with its responses. Some
 * hosts act on them, even from a container: they would request the rewritten
 * path again (`/` → `/en`, redirected to `/`, without end).
 */
const NEXT_MIDDLEWARE_HEADERS: ReadonlySet<string> = new Set([
  'x-middleware-next',
  'x-middleware-override-headers',
  'x-middleware-rewrite',
]);

/** Headers of the application meant for the browser. */
const getResponseHeaders = (
  headers: IncomingHttpHeaders
): IncomingHttpHeaders =>
  Object.fromEntries(
    Object.entries(headers).filter(
      ([name]) => !NEXT_MIDDLEWARE_HEADERS.has(name)
    )
  );

/** Whether the answer is a page: a `304` has no type, the request tells. */
const isPageResponse = (
  request: IncomingMessage,
  { statusCode, headers }: IncomingMessage
): boolean =>
  statusCode === 304
    ? Boolean(request.headers.accept?.includes('text/html'))
    : Boolean(headers['content-type']?.startsWith('text/html'));

const sendUnavailable = (response: ServerResponse, isStarting: boolean) => {
  if (!response.headersSent) {
    response.writeHead(isStarting ? 503 : 502, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Retry-After': '1',
    });
  }

  response.end(isStarting ? 'Application starting' : 'Bad Gateway');
};

export type LiveProxy = {
  /** Forwards an HTTP request to the application. */
  handleRequest: (request: IncomingMessage, response: ServerResponse) => void;
  /** Forwards a WebSocket upgrade (HMR, application sockets). */
  handleUpgrade: (
    request: IncomingMessage,
    socket: Duplex,
    head: Buffer
  ) => void;
};

/**
 * Forwards every request to the application listening on `applicationPort`,
 * bodies streamed in both directions (streamed HTML, SSE).
 *
 * @param applicationPort - Port of the `--with` application.
 * @param applicationHost - Its host. Node 20+ and Bun try every address of
 * `localhost`: `vite preview` listens on `::1` only, others on IPv4 only.
 * @param getChangedRevisions - Dictionaries changed since the build, sent with
 * the pages (`Server-Timing`).
 */
export const createLiveProxy = (
  applicationPort: number,
  applicationHost = 'localhost',
  getChangedRevisions?: () => Record<string, string>
): LiveProxy => ({
  handleRequest: (request, response) => {
    const proxyRequest = httpRequest(
      {
        host: applicationHost,
        port: applicationPort,
        method: request.method,
        path: request.url,
        headers: getForwardedHeaders(request),
      },
      (proxyResponse) => {
        const headers = getResponseHeaders(proxyResponse.headers);
        const liveServerTiming =
          getChangedRevisions && isPageResponse(request, proxyResponse)
            ? getLiveServerTiming(getChangedRevisions(), Date.now())
            : undefined;

        if (liveServerTiming) {
          headers['server-timing'] = [
            headers['server-timing'],
            liveServerTiming,
          ]
            .filter(Boolean)
            .join(', ');
        }

        response.writeHead(
          proxyResponse.statusCode ?? 502,
          proxyResponse.statusMessage,
          headers
        );
        proxyResponse.pipe(response);
        // The application died before the end: the browser must not wait for it
        proxyResponse.on('close', () => {
          if (!proxyResponse.complete) response.destroy();
        });
      }
    );

    proxyRequest.on('error', (error: NodeJS.ErrnoException) =>
      sendUnavailable(response, error.code === 'ECONNREFUSED')
    );
    // The browser left: stop the work of the application too
    response.on('close', () => {
      if (!response.writableFinished) proxyRequest.destroy();
    });

    request.pipe(proxyRequest);
  },

  handleUpgrade: (request, socket, head) => {
    const applicationSocket = connect(applicationPort, applicationHost, () => {
      const headerLines = Object.entries(getForwardedHeaders(request)).flatMap(
        ([name, value]) =>
          Array.isArray(value)
            ? value.map((item) => `${name}: ${item}`)
            : value === undefined
              ? []
              : [`${name}: ${value}`]
      );

      applicationSocket.write(
        `${request.method} ${request.url} HTTP/${request.httpVersion}\r\n${headerLines.join('\r\n')}\r\n\r\n`
      );

      if (head.length > 0) applicationSocket.write(head);

      applicationSocket.pipe(socket);
      socket.pipe(applicationSocket);
    });

    const closeBoth = () => {
      applicationSocket.destroy();
      socket.destroy();
    };

    applicationSocket.on('error', closeBoth);
    socket.on('error', closeBoth);
  },
});
