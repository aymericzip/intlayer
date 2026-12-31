import { afterEach, describe, expect, it } from 'bun:test';
import { createServer, request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  createLiveProxy,
  getLiveRoutePath,
  checkLiveSyncURL,
  parseLiveProxyPorts,
} from './liveProxy';

describe('parseLiveProxyPorts', () => {
  it('reads two distinct ports', () => {
    expect(parseLiveProxyPorts('3000:4143')).toEqual({
      publicPort: 3000,
      applicationPort: 4143,
    });
    expect(parseLiveProxyPorts(undefined)).toBeUndefined();
    expect(parseLiveProxyPorts('3000')).toBeUndefined();
    expect(parseLiveProxyPorts('3000:3000')).toBeUndefined();
    expect(parseLiveProxyPorts('3000:70000')).toBeUndefined();
  });
});

describe('getLiveRoutePath', () => {
  it('keeps the live routes only', () => {
    expect(getLiveRoutePath('/_intlayer/state')).toBe('/state');
    expect(getLiveRoutePath('/_intlayer/dictionaries/home/fr?revision=a')).toBe(
      '/dictionaries/home/fr?revision=a'
    );
    expect(getLiveRoutePath('/_intlayer')).toBe('/');
    expect(getLiveRoutePath('/_intlayerX/state')).toBeUndefined();
    expect(getLiveRoutePath('/about')).toBeUndefined();
  });
});

describe('checkLiveSyncURL', () => {
  const proxyPorts = { publicPort: 3000, applicationPort: 4143 };

  it('accepts no liveSyncURL, or the public origin, in proxy mode', () => {
    expect(checkLiveSyncURL(undefined, proxyPorts, 4000)).toBe(undefined);
    expect(checkLiveSyncURL('http://localhost:3000', proxyPorts, 4000)).toBe(
      undefined
    );
  });

  it('fails on a local URL of another port than the public one', () => {
    expect(
      checkLiveSyncURL('http://localhost:4000', proxyPorts, 4000)
    ).toMatchObject({ level: 'error' });
    expect(
      checkLiveSyncURL('http://127.0.0.1:4143', proxyPorts, 4000)
    ).toMatchObject({ level: 'error' });
  });

  it('warns on a remote URL in proxy mode', () => {
    expect(
      checkLiveSyncURL('https://live.example.com', proxyPorts, 4000)
    ).toMatchObject({ level: 'warn' });
  });

  it('expects the origin of the own port without proxy', () => {
    expect(checkLiveSyncURL('http://localhost:4000', undefined, 4000)).toBe(
      undefined
    );
    expect(checkLiveSyncURL('https://live.example.com', undefined, 4000)).toBe(
      undefined
    );
    expect(
      checkLiveSyncURL('http://localhost:5000', undefined, 4000)
    ).toMatchObject({ level: 'error' });
    expect(checkLiveSyncURL(undefined, undefined, 4000)).toMatchObject({
      level: 'warn',
      message: expect.stringContaining('http://localhost:4000'),
    });
  });
});

const servers: Server[] = [];

const listen = (server: Server, host = '127.0.0.1') =>
  new Promise<number>((resolve, reject) => {
    servers.push(server);
    server.once('error', reject);
    server.listen(0, host, () =>
      resolve((server.address() as AddressInfo).port)
    );
  });

const get = (port: number, path: string) =>
  new Promise<{
    status?: number;
    body: string;
    headers: Record<string, unknown>;
  }>((resolve, reject) => {
    request({ host: '127.0.0.1', port, path }, (response) => {
      let body = '';
      response.on('data', (chunk) => {
        body += chunk;
      });
      response.on('end', () =>
        resolve({
          status: response.statusCode,
          body,
          headers: response.headers,
        })
      );
    })
      .on('error', reject)
      .end();
  });

afterEach(async () => {
  await Promise.all(
    servers
      .splice(0)
      .map((server) => new Promise((resolve) => server.close(resolve)))
  );
});

describe('createLiveProxy', () => {
  it('forwards requests with the forwarded headers', async () => {
    const applicationPort = await listen(
      createServer((applicationRequest, applicationResponse) => {
        applicationResponse.writeHead(201, { 'Set-Cookie': ['a=1', 'b=2'] });
        applicationResponse.end(
          JSON.stringify({
            url: applicationRequest.url,
            forwardedFor: applicationRequest.headers['x-forwarded-for'],
            forwardedProto: applicationRequest.headers['x-forwarded-proto'],
          })
        );
      })
    );
    const liveProxy = createLiveProxy(applicationPort);
    const proxyPort = await listen(createServer(liveProxy.handleRequest));

    const { status, body, headers } = await get(proxyPort, '/about?tab=1');

    expect(status).toBe(201);
    expect(headers['set-cookie']).toEqual(['a=1', 'b=2']);
    expect(JSON.parse(body)).toEqual({
      url: '/about?tab=1',
      forwardedFor: '127.0.0.1',
      forwardedProto: 'http',
    });
  });

  it('hides the internal headers of the Next.js middleware', async () => {
    const applicationPort = await listen(
      createServer((_applicationRequest, applicationResponse) => {
        applicationResponse.writeHead(200, {
          'x-middleware-rewrite': '/en',
          'x-middleware-next': '1',
          'x-middleware-cache': 'no-cache',
        });
        applicationResponse.end();
      })
    );
    const liveProxy = createLiveProxy(applicationPort);
    const proxyPort = await listen(createServer(liveProxy.handleRequest));

    const { headers } = await get(proxyPort, '/');

    expect(headers).not.toHaveProperty('x-middleware-rewrite');
    expect(headers).not.toHaveProperty('x-middleware-next');
    // Read by the browser
    expect(headers['x-middleware-cache']).toBe('no-cache');
  });

  it('tells the pages, and only them, what changed since the build', async () => {
    const applicationPort = await listen(
      createServer((applicationRequest, applicationResponse) => {
        const isPage = applicationRequest.url === '/';

        applicationResponse.writeHead(200, {
          'Content-Type': isPage ? 'text/html; charset=utf-8' : 'text/css',
          'Server-Timing': 'app;dur=5',
        });
        applicationResponse.end();
      })
    );
    const liveProxy = createLiveProxy(applicationPort, undefined, () => ({
      home: 'next',
    }));
    const proxyPort = await listen(createServer(liveProxy.handleRequest));

    expect((await get(proxyPort, '/')).headers['server-timing']).toMatch(
      /^app;dur=5, intlayer-live;dur=\d+;desc="home=next"$/
    );
    expect((await get(proxyPort, '/a.css')).headers['server-timing']).toBe(
      'app;dur=5'
    );
  });

  it('reaches an application listening on IPv6 only (`vite preview`)', async () => {
    const applicationPort = await listen(
      createServer((_applicationRequest, applicationResponse) =>
        applicationResponse.end('ipv6')
      ),
      '::1'
    ).catch(() => undefined);

    // No IPv6 loopback on this machine
    if (applicationPort === undefined) return;

    const liveProxy = createLiveProxy(applicationPort);
    const proxyPort = await listen(createServer(liveProxy.handleRequest));

    const { status, body } = await get(proxyPort, '/');

    expect(status).toBe(200);
    expect(body).toBe('ipv6');
  });

  it('answers 503 while the application is not listening', async () => {
    const closedServer = createServer();
    const closedPort = await listen(closedServer);
    await new Promise((resolve) => closedServer.close(resolve));
    servers.splice(servers.indexOf(closedServer), 1);

    const liveProxy = createLiveProxy(closedPort);
    const proxyPort = await listen(createServer(liveProxy.handleRequest));

    const { status, headers } = await get(proxyPort, '/');

    expect(status).toBe(503);
    expect(headers['retry-after']).toBe('1');
  });

  it('ends the response when the application dies before its end', async () => {
    const applicationPort = await listen(
      createServer((_applicationRequest, applicationResponse) => {
        applicationResponse.write('partial');
        setTimeout(() => applicationResponse.destroy(), 20);
      })
    );
    const liveProxy = createLiveProxy(applicationPort);
    const proxyPort = await listen(createServer(liveProxy.handleRequest));

    const isComplete = await new Promise<boolean>((resolve, reject) => {
      request({ host: '127.0.0.1', port: proxyPort }, (response) => {
        response.resume();
        response.on('error', () => undefined);
        response.on('close', () => resolve(response.complete));
      })
        .on('error', reject)
        .end();
    });

    expect(isComplete).toBe(false);
  });
});
