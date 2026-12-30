import { lookup as dnsLookup } from 'node:dns/promises';
import {
  createServer,
  type IncomingHttpHeaders,
  request as httpRequest,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import net from 'node:net';
import type { Duplex } from 'node:stream';
import { logger } from '@logger';
import { isPrivateOrReservedIp } from '@utils/isPublicAddress';

/** Set on the answers of the proxy itself, never on those of a website. */
export const PROXY_FAILURE_HEADER = 'x-intlayer-proxy-failure';

/** Why the proxy did not forward a request. */
export type ProxyFailure = 'forbidden' | 'unreachable';

const CONNECT_TIMEOUT_MS = 30_000;

/** Copies headers without the ones of the exchange with the proxy itself. */
const omitProxyHeaders = ({
  'proxy-connection': _proxyConnection,
  'proxy-authorization': _proxyAuthorization,
  [PROXY_FAILURE_HEADER]: _proxyFailure,
  ...headers
}: IncomingHttpHeaders): IncomingHttpHeaders => headers;

class ForbiddenAddressError extends Error {}

/**
 * Resolves a hostname to the address to connect to. The connection must use
 * this address: resolving the name again could give another one (DNS
 * rebinding).
 *
 * @throws {ForbiddenAddressError} When one of its addresses is not public.
 */
const resolvePublicAddress = async (hostname: string): Promise<string> => {
  const host = hostname.replace(/^\[|\]$/g, '');
  const addresses = net.isIP(host)
    ? [host]
    : (await dnsLookup(host, { all: true })).map(({ address }) => address);

  if (addresses.length === 0 || addresses.some(isPrivateOrReservedIp)) {
    throw new ForbiddenAddressError(`Refused to connect to ${host}`);
  }

  // The hosts of the backend do not all have an IPv6 route
  return addresses.find((address) => net.isIPv4(address)) ?? addresses[0];
};

const getFailure = (error: unknown): ProxyFailure =>
  error instanceof ForbiddenAddressError ? 'forbidden' : 'unreachable';

const FAILURE_STATUS: Record<ProxyFailure, string> = {
  forbidden: '403 Forbidden',
  unreachable: '502 Bad Gateway',
};

/** Forwards an `http://` request. */
const forwardRequest = async (
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> => {
  const answerFailure = (error: unknown): void => {
    const failure = getFailure(error);
    if (failure === 'forbidden') logger.warn(`[publicNetworkProxy] ${error}`);
    if (response.headersSent) {
      response.destroy();
      return;
    }
    response.writeHead(Number.parseInt(FAILURE_STATUS[failure], 10), {
      [PROXY_FAILURE_HEADER]: failure,
    });
    response.end();
  };

  try {
    const url = new URL(request.url ?? '');
    if (url.protocol !== 'http:') throw new ForbiddenAddressError(url.protocol);

    const address = await resolvePublicAddress(url.hostname);
    const headers = { ...omitProxyHeaders(request.headers), host: url.host };

    const upstreamRequest = httpRequest(
      {
        host: address,
        port: url.port || 80,
        path: `${url.pathname}${url.search}`,
        method: request.method,
        headers,
        timeout: CONNECT_TIMEOUT_MS,
      },
      (upstreamResponse) => {
        response.writeHead(
          upstreamResponse.statusCode ?? 502,
          omitProxyHeaders(upstreamResponse.headers)
        );
        upstreamResponse.on('error', () => response.destroy());
        upstreamResponse.pipe(response);
      }
    );
    upstreamRequest.on('timeout', () =>
      upstreamRequest.destroy(new Error('Timeout'))
    );
    upstreamRequest.on('error', answerFailure);
    response.on('close', () => upstreamRequest.destroy());
    request.pipe(upstreamRequest);
  } catch (error) {
    answerFailure(error);
  }
};

/** Opens the tunnel of an `https://` or WebSocket connection. */
const openTunnel = async (
  request: IncomingMessage,
  clientSocket: Duplex,
  head: Buffer
): Promise<void> => {
  let isOpen = false;

  const answerFailure = (error: unknown): void => {
    const failure = getFailure(error);
    if (failure === 'forbidden') logger.warn(`[publicNetworkProxy] ${error}`);
    if (isOpen) {
      clientSocket.destroy();
      return;
    }
    clientSocket.end(
      `HTTP/1.1 ${FAILURE_STATUS[failure]}\r\n${PROXY_FAILURE_HEADER}: ${failure}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n`
    );
  };

  clientSocket.on('error', () => clientSocket.destroy());

  try {
    const { hostname, port } = new URL(`http://${request.url}`);
    const address = await resolvePublicAddress(hostname);
    const upstreamSocket = net.connect({
      host: address,
      port: Number(port || 80),
    });

    const connectTimer = setTimeout(
      () => upstreamSocket.destroy(new Error('Timeout')),
      CONNECT_TIMEOUT_MS
    );

    upstreamSocket.once('connect', () => {
      clearTimeout(connectTimer);
      isOpen = true;
      clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      if (head.length > 0) upstreamSocket.write(head);
      upstreamSocket.pipe(clientSocket);
      clientSocket.pipe(upstreamSocket);
    });
    upstreamSocket.on('error', answerFailure);
    upstreamSocket.on('close', () => {
      clearTimeout(connectTimer);
      if (isOpen) clientSocket.destroy();
    });
    clientSocket.on('close', () => upstreamSocket.destroy());
  } catch (error) {
    answerFailure(error);
  }
};

const startProxy = async (): Promise<string> => {
  const server = createServer((request, response) => {
    void forwardRequest(request, response);
  });
  server.on('connect', (request, socket, head) => {
    void openTunnel(request, socket, head);
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  // The proxy alone must not keep a script or a job running
  server.unref();

  return `http://127.0.0.1:${(server.address() as net.AddressInfo).port}`;
};

let proxyUrl: Promise<string> | undefined;

/**
 * URL of the local proxy for requests to addresses a user chose. It resolves
 * each host once, checks the address and connects to that same address, so a
 * domain cannot pass the check then lead to the internal network. Started on
 * first use, reachable from this machine only.
 */
export const getPublicNetworkProxyUrl = (): Promise<string> => {
  proxyUrl ??= startProxy().catch((error) => {
    proxyUrl = undefined;
    throw error;
  });
  return proxyUrl;
};
