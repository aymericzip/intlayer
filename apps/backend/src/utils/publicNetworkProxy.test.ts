import { afterAll, beforeAll, describe, expect, it, vi } from 'bun:test';
import { createServer } from 'node:http';
import net from 'node:net';
import { gzipSync } from 'node:zlib';

// No DNS in tests. The loopback stands for a public address, so a local server
// plays the website.
const lookup = vi.fn(async (hostname: string) => [
  { address: hostname.startsWith('private') ? '10.0.0.1' : '127.0.0.1' },
]);
vi.mock('node:dns/promises', () => ({ lookup, default: { lookup } }));
vi.mock('@utils/isPublicAddress', () => ({
  isPrivateOrReservedIp: (address: string) => address !== '127.0.0.1',
}));

const { fetchThroughPublicProxy, UnsafeUrlError } =
  await import('./isPublicUrl');
const { getPublicNetworkProxyUrl } = await import('./publicNetworkProxy');

const website = createServer((request, response) => {
  if (request.url === '/gzip') {
    response.writeHead(200, { 'content-encoding': 'gzip' });
    response.end(gzipSync('compressed'));
    return;
  }
  const chunks: Buffer[] = [];
  request.on('data', (chunk) => chunks.push(chunk));
  request.on('end', () => {
    response.writeHead(201, { 'x-intlayer-proxy-failure': 'forbidden' });
    response.end(
      `${request.method} ${request.headers.host} ${request.url} ${Buffer.concat(chunks)}`
    );
  });
});

let port: number;

beforeAll(async () => {
  await new Promise<void>((resolve) =>
    website.listen(0, '127.0.0.1', () => resolve())
  );
  port = (website.address() as net.AddressInfo).port;
});

afterAll(() => {
  website.close();
});

/** Asks the proxy for a tunnel and returns the first line of its answer. */
const openTunnel = async (target: string): Promise<string> => {
  const { hostname, port: proxyPort } = new URL(
    await getPublicNetworkProxyUrl()
  );
  return new Promise((resolve, reject) => {
    const socket = net.connect(Number(proxyPort), hostname, () => {
      socket.write(`CONNECT ${target} HTTP/1.1\r\nHost: ${target}\r\n\r\n`);
    });
    socket.once('data', (data) => {
      resolve(String(data).split('\r\n')[0]);
      socket.destroy();
    });
    socket.once('error', reject);
  });
};

describe('public network proxy', () => {
  it('forwards a request and resolves its host once', async () => {
    lookup.mockClear();

    const response = await fetchThroughPublicProxy(
      `http://website.test:${port}/hook?id=1`,
      { method: 'POST', body: 'payload' }
    );

    expect(response.status).toBe(201);
    expect(await response.text()).toBe(
      `POST website.test:${port} /hook?id=1 payload`
    );
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it('keeps compressed answers readable', async () => {
    const response = await fetchThroughPublicProxy(
      `http://website.test:${port}/gzip`
    );

    expect(await response.text()).toBe('compressed');
  });

  it('refuses a host that leads to a non-public address', async () => {
    await expect(
      fetchThroughPublicProxy(`http://private.test:${port}/`)
    ).rejects.toBeInstanceOf(UnsafeUrlError);
    await expect(
      fetchThroughPublicProxy('https://private.test/')
    ).rejects.toThrow();
  });

  it('opens tunnels to public addresses only', async () => {
    expect(await openTunnel(`website.test:${port}`)).toContain('200');
    expect(await openTunnel(`private.test:${port}`)).toContain('403');
    expect(await openTunnel(`10.0.0.1:${port}`)).toContain('403');
  });

  it('reports a website that does not answer', async () => {
    await expect(
      fetchThroughPublicProxy('http://website.test:1/')
    ).rejects.toThrow('Unable to connect');
  });
});
