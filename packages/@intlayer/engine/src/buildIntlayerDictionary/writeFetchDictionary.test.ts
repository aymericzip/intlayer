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
});
