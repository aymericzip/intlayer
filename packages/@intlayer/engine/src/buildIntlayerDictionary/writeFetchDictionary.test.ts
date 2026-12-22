import { describe, expect, it } from 'bun:test';
import { generateDictionaryEntryPoint } from './writeFetchDictionary';

describe('generateDictionaryEntryPoint', () => {
  it('fetches the live route under /_intlayer, on the page origin by default', () => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary'
    );

    expect(entryPoint).toContain(
      "fetch(`${liveContent.url ?? ''}/_intlayer/dictionaries/home/en`)"
    );
  });

  it('reads liveContent from the built configuration, not from intlayer', () => {
    const esmEntryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary'
    );
    const cjsEntryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary',
      'cjs',
      [],
      '../../build/config'
    );

    expect(esmEntryPoint).toContain(
      "import { liveContent } from '../config/configuration.mjs';"
    );
    expect(cjsEntryPoint).toContain(
      "const { liveContent } = require('../../build/config/configuration.cjs');"
    );
    expect(esmEntryPoint).not.toContain("'intlayer'");
  });

  it('fetches nested dictionaries on the same route', () => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary',
      'esm',
      ['navigation']
    );

    expect(entryPoint).toContain('/_intlayer/dictionaries/navigation/en`)');
  });

  it('imports the build-time fallback lazily in ESM, out of the static graph', () => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary',
      'esm',
      ['navigation']
    );

    expect(entryPoint).not.toMatch(/^import .* from '\.\.\/dynamic/m);
    expect(entryPoint).toContain("import('../dynamic_dictionary/home.mjs')");
    expect(entryPoint).toContain(
      "import('../dynamic_dictionary/navigation.mjs')"
    );
  });

  it('keeps a synchronous require for the CJS fallback', () => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary',
      'cjs'
    );

    expect(entryPoint).toContain(
      "const dynContent = require('../dynamic_dictionary/home.cjs');"
    );
    expect(entryPoint).not.toContain('await dynContent');
  });

  it('keeps the `const content` shape the preload transforms recognize', () => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary'
    );

    expect(entryPoint).toContain('const content = {');
  });

  it('leaves the order of the given locales untouched', () => {
    const locales = ['fr', 'en', 'de'];

    generateDictionaryEntryPoint('home', locales, '../dynamic_dictionary');

    expect(locales).toEqual(['fr', 'en', 'de']);
  });

  /**
   * Runs a CJS entry point with a stubbed `fetch` and the given build-time
   * content, and returns what its `en` loader resolves. Runs as in a page
   * unless `document` is `undefined`, as on a server.
   */
  const loadEnglish = async (
    nestedKeys: string[],
    response: Response,
    {
      document,
      url,
      onFetch,
    }: { document?: object; url?: string; onFetch?: (url: string) => void } = {
      document: {},
    }
  ): Promise<unknown> => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary',
      'cjs',
      nestedKeys
    );
    const builtContent = (key: string) => ({
      en: async () => ({ key, source: 'build' }),
    });
    const fakeRequire = (path: string) =>
      path.includes('configuration')
        ? { liveContent: { url } }
        : builtContent(path.includes('/footer.') ? 'footer' : 'home');
    const module = { exports: {} as Record<string, () => Promise<unknown>> };

    new Function('require', 'module', 'document', 'fetch', entryPoint)(
      fakeRequire,
      module,
      document,
      async (requestedURL: string) => {
        onFetch?.(requestedURL);

        return response;
      }
    );

    return await module.exports.en!();
  };

  it('falls back to the built content when the live route answers an error', async () => {
    const notFound = new Response('{"error":true}', { status: 404 });

    expect(await loadEnglish([], notFound)).toEqual({
      key: 'home',
      source: 'build',
    });
  });

  it('falls back to the built content of a nested dictionary on an error status', async () => {
    const notFound = new Response('{"error":true}', { status: 404 });

    expect(await loadEnglish(['footer'], notFound)).toEqual({
      key: 'home',
      source: 'build',
      nestedDictionaries: { footer: { key: 'footer', source: 'build' } },
    });
  });

  it('returns the live dictionary on a successful response', async () => {
    const live = new Response('{"key":"home","source":"live"}');

    expect(await loadEnglish([], live)).toEqual({
      key: 'home',
      source: 'live',
    });
  });

  it('reads the built content without a request on a server missing the live URL', async () => {
    const requestedURLs: string[] = [];
    const live = new Response('{"key":"home","source":"live"}');

    expect(
      await loadEnglish(['footer'], live, {
        onFetch: (requestedURL) => requestedURLs.push(requestedURL),
      })
    ).toEqual({
      key: 'home',
      source: 'build',
      nestedDictionaries: { footer: { key: 'footer', source: 'build' } },
    });
    expect(requestedURLs).toEqual([]);
  });

  it('fetches on a server given the live URL', async () => {
    const requestedURLs: string[] = [];
    const live = new Response('{"key":"home","source":"live"}');

    expect(
      await loadEnglish([], live, {
        url: 'http://localhost:4000',
        onFetch: (requestedURL) => requestedURLs.push(requestedURL),
      })
    ).toEqual({ key: 'home', source: 'live' });
    expect(requestedURLs).toEqual([
      'http://localhost:4000/_intlayer/dictionaries/home/en',
    ]);
  });
});
