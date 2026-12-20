import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  mkdir,
  mkdtemp,
  rm,
  unlink,
  utimes,
  writeFile,
} from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  createDictionaryFileReader,
  createLiveDictionaryRoutes,
} from './liveDictionaries';
import { createLiveServerState } from './liveServerState';

type TestDictionary = { key: string; content: { title: string } };

let directory: string;

/** Writes `<key>.json` with an explicit modification time, so rewrites differ. */
const writeDictionary = async (
  key: string,
  content: string,
  modifiedSecond: number
) => {
  const filePath = join(directory, `${key}.json`);

  await writeFile(filePath, content);
  await utimes(filePath, modifiedSecond, modifiedSecond);
};

const dictionaryJSON = (title: string) =>
  JSON.stringify({ key: 'home', content: { title } });

describe('createDictionaryFileReader', () => {
  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'intlayer-live-dictionaries-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('serves the content written after the first read', async () => {
    const reader = createDictionaryFileReader<TestDictionary>(directory);

    await writeDictionary('home', dictionaryJSON('Before'), 1_000);
    expect(reader.read('home')?.content.title).toBe('Before');

    await writeDictionary('home', dictionaryJSON('After'), 2_000);
    expect(reader.read('home')?.content.title).toBe('After');
  });

  it('reuses the parsed value while the file is unchanged', async () => {
    const reader = createDictionaryFileReader<TestDictionary>(directory);

    await writeDictionary('home', dictionaryJSON('Same'), 1_000);

    expect(reader.read('home')).toBe(reader.read('home'));
  });

  it('serves the last valid content while the file is being rewritten', async () => {
    const reader = createDictionaryFileReader<TestDictionary>(directory);

    await writeDictionary('home', dictionaryJSON('Valid'), 1_000);
    reader.read('home');
    await writeDictionary('home', '{"key":"home","con', 2_000);

    expect(reader.read('home')?.content.title).toBe('Valid');
  });

  it('serves nothing for a missing, deleted or escaping key', async () => {
    const reader = createDictionaryFileReader<TestDictionary>(directory);

    await writeDictionary('home', dictionaryJSON('Home'), 1_000);
    reader.read('home');
    await unlink(join(directory, 'home.json'));

    expect(reader.read('home')).toBeUndefined();
    expect(reader.read('missing')).toBeUndefined();
    expect(reader.read('../home')).toBeUndefined();
  });

  it('lists every dictionary, added ones included', async () => {
    const reader = createDictionaryFileReader<TestDictionary>(directory);

    await writeDictionary('home', dictionaryJSON('Home'), 1_000);
    expect(Object.keys(reader.readAll())).toEqual(['home']);

    await writeDictionary('about', dictionaryJSON('About'), 1_000);
    await writeFile(join(directory, 'notes.txt'), 'not a dictionary');

    expect(Object.keys(reader.readAll()).sort()).toEqual(['about', 'home']);
  });

  it('serves nothing when the directory does not exist', () => {
    const reader = createDictionaryFileReader<TestDictionary>(
      join(directory, 'missing')
    );

    expect(reader.readAll()).toEqual({});
  });
});

/** Request and response doubles recording what a route answers. */
const requestRoute = (
  routes: ReturnType<typeof createLiveDictionaryRoutes>,
  url: string
) => {
  const response = { writeHead: vi.fn(), end: vi.fn() };
  const isAnswered = routes.handleRequest(
    { url } as IncomingMessage,
    response as unknown as ServerResponse
  );

  return {
    isAnswered,
    status: response.writeHead.mock.calls[0]?.[0] as number | undefined,
    headers: response.writeHead.mock.calls[0]?.[1] as
      | Record<string, string>
      | undefined,
    body: response.end.mock.calls[0]?.[0] as string | undefined,
  };
};

describe('createLiveDictionaryRoutes', () => {
  let routes: ReturnType<typeof createLiveDictionaryRoutes>;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'intlayer-live-routes-'));

    const dictionariesDir = join(directory, 'dictionary');
    const unmergedDictionariesDir = join(directory, 'unmerged_dictionary');

    await mkdir(dictionariesDir);
    await mkdir(unmergedDictionariesDir);
    await writeFile(
      join(dictionariesDir, 'home.json'),
      JSON.stringify({
        key: 'home',
        filePath: 'src/home.content.ts',
        creatorId: 'user',
        projectIds: ['project'],
        content: {
          title: {
            nodeType: 'translation',
            translation: { en: 'Hello', fr: 'Bonjour' },
          },
        },
      })
    );
    await writeFile(
      join(unmergedDictionariesDir, 'home.json'),
      JSON.stringify([{ key: 'home', content: {} }])
    );

    const configuration = {
      system: { dictionariesDir, unmergedDictionariesDir },
      internationalization: { defaultLocale: 'en' },
      log: { mode: 'disabled' },
    } as unknown as IntlayerConfig;

    routes = createLiveDictionaryRoutes(
      configuration,
      createLiveServerState(configuration)
    );
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('serves the content of a locale with its revision', () => {
    const { status, body } = requestRoute(
      routes,
      '/dictionaries/home/fr?revision=abc'
    );

    expect(status).toBe(200);
    // A per-locale dictionary, like the chunks of `importMode: 'dynamic'`
    expect(JSON.parse(body ?? '')).toMatchObject({
      key: 'home',
      locale: 'fr',
      revision: expect.any(String),
      content: { title: 'Bonjour' },
    });
  });

  it('lets only the current revision be cached', () => {
    const { body, headers } = requestRoute(routes, '/dictionaries/home/fr');
    const { revision } = JSON.parse(body ?? '');

    expect(headers?.['Cache-Control']).toBe('no-store');
    expect(
      requestRoute(routes, `/dictionaries/home/fr?revision=${revision}`)
        .headers?.['Cache-Control']
    ).toBe('public, max-age=31536000, immutable');
  });

  it('answers a non-JSON 404 for an unknown dictionary', () => {
    const { status, body } = requestRoute(routes, '/dictionaries/missing/en');

    expect(status).toBe(404);
    expect(() => JSON.parse(body ?? '')).toThrow();
  });

  it('answers a 404 for a path that is not valid percent-encoding', () => {
    expect(requestRoute(routes, '/dictionaries/%E0%A4%A/en').status).toBe(404);
  });

  it('keeps the fields the browser does not read private', () => {
    const { body } = requestRoute(routes, '/dictionaries/home/fr');

    expect(Object.keys(JSON.parse(body ?? '')).sort()).toEqual([
      'content',
      'key',
      'locale',
      'revision',
    ]);
  });

  it('never lists the dictionaries', () => {
    expect(requestRoute(routes, '/dictionaries').status).toBe(404);
    expect(requestRoute(routes, '/dictionaries/home').status).toBe(404);
    expect(requestRoute(routes, '/unmerged_dictionaries').isAnswered).toBe(
      false
    );
  });

  it('leaves the other routes to the server', () => {
    expect(requestRoute(routes, '/state').isAnswered).toBe(false);
    expect(requestRoute(routes, '/dictionariesX').isAnswered).toBe(false);
  });
});
