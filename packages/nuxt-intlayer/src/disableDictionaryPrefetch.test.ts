import { describe, expect, it } from 'bun:test';
import { disableDictionaryPrefetch } from './disableDictionaryPrefetch';

const system = {
  baseDir: '/project',
  dynamicDictionariesDir: '/project/.intlayer/dynamic_dictionary',
};

const DICTIONARIES_KEY = '../.intlayer/dynamic_dictionary';

const createManifest = () => ({
  'pages/index.vue': { name: 'pages', prefetch: true },
  [`${DICTIONARIES_KEY}/home.mjs`]: { name: 'home', prefetch: true },
  [`${DICTIONARIES_KEY}/json/home/en.json`]: {
    name: 'intlayer-index-en',
    prefetch: true,
  },
  [`${DICTIONARIES_KEY}/json/home/fr.json`]: {
    name: 'fr',
    prefetch: true,
    imports: ['_group.js', '_runtime.js'],
  },
  '_group.js': { name: 'intlayer-index-fr', prefetch: true },
  '_runtime.js': { name: 'runtime', prefetch: true },
});

describe('disableDictionaryPrefetch', () => {
  it('stops prefetching the dictionaries and their shared chunks', () => {
    const manifest = createManifest();
    disableDictionaryPrefetch(manifest, system);

    expect(
      Object.entries(manifest)
        .filter(([, chunk]) => !chunk.prefetch)
        .map(([manifestKey]) => manifestKey)
    ).toEqual([
      `${DICTIONARIES_KEY}/json/home/en.json`,
      `${DICTIONARIES_KEY}/json/home/fr.json`,
      '_group.js',
    ]);
  });

  it('matches keys relative to the project root', () => {
    const manifest = {
      '.intlayer/dynamic_dictionary/json/home/en.json': { prefetch: true },
    };
    disableDictionaryPrefetch(manifest, system);

    expect(
      manifest['.intlayer/dynamic_dictionary/json/home/en.json'].prefetch
    ).toBe(false);
  });
});
