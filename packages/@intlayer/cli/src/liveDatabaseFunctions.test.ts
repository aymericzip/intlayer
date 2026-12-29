import { afterAll, beforeAll, describe, expect, it, vi } from 'bun:test';
import { mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createLiveDatabaseFunctions } from './liveDatabaseFunctions';

let directory: string;
let handlerPath: string;

const writeHandler = async (version: string, modifiedSecond: number) => {
  await writeFile(
    handlerPath,
    `export const handleDatabaseRequest = async (request) =>
  Response.json({
    version: '${version}',
    url: request.url,
    cookie: request.headers.get('cookie'),
    body: await request.json(),
  });`
  );
  await utimes(handlerPath, modifiedSecond, modifiedSecond);
};

const getConfiguration = (exposeFunctions: boolean) =>
  ({
    auth: {},
    liveContent: { enabled: true },
    database: { exposeFunctions },
    log: { mode: 'disabled' },
  }) as unknown as IntlayerConfig;

const call = async (
  exposeFunctions: boolean,
  body: string,
  url = '/db',
  loadHandlerPath = async () => handlerPath
) => {
  const { promise, resolve } = Promise.withResolvers<string>();
  const writeHead = vi.fn();
  const request = Object.assign(Readable.from([Buffer.from(body)]), {
    method: 'POST',
    url,
    headers: {
      host: 'app.example.com',
      cookie: 'session=1',
      'content-type': 'application/json',
    },
    socket: { remoteAddress: '127.0.0.1' },
  });
  const isHandled = createLiveDatabaseFunctions(
    getConfiguration(exposeFunctions),
    loadHandlerPath
  ).handleRequest(
    request as unknown as IncomingMessage,
    { writeHead, end: resolve } as unknown as ServerResponse
  );

  if (!isHandled) return undefined;

  const responseBody = JSON.parse(await promise);

  return { status: writeHead.mock.calls[0]?.[0], body: responseBody };
};

describe('createLiveDatabaseFunctions', () => {
  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'intlayer-live-functions-'));
    handlerPath = join(directory, 'handler.mjs');
  });
  afterAll(() => rm(directory, { recursive: true, force: true }));

  it('runs the bundle with the cookies and the address of the visitor', async () => {
    await writeHandler('first', 1_000);

    expect(await call(true, '{"name":"comment.add"}')).toEqual({
      status: 200,
      body: {
        version: 'first',
        url: 'http://app.example.com/db',
        cookie: 'session=1',
        body: { name: 'comment.add' },
      },
    });
  });

  it('runs the last bundle after an edit', async () => {
    await writeHandler('second', 2_000);

    expect((await call(true, '{}'))?.body.version).toBe('second');
  });

  it('refuses the calls unless exposeFunctions is on', async () => {
    const loadHandlerPath = vi.fn(async () => handlerPath);

    expect(await call(false, '{}', '/db', loadHandlerPath)).toMatchObject({
      status: 404,
      body: { error: { code: 'FUNCTION_NOT_FOUND' } },
    });
    expect(loadHandlerPath).not.toHaveBeenCalled();
  });

  it('refuses a body that is too large', async () => {
    expect((await call(true, 'a'.repeat(1024 * 1024 + 1)))?.status).toBe(413);
  });

  it('keeps the cause of a failure in the logs', async () => {
    const response = await call(true, '{}', '/db', async () => {
      throw new Error('/srv/app/secret.db.ts');
    });

    expect(response?.status).toBe(500);
    expect(JSON.stringify(response?.body)).not.toContain('secret');
  });

  it('leaves the other routes', async () => {
    expect(await call(true, '{}', '/state')).toBeUndefined();
  });
});
