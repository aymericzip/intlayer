import { describe, expect, it } from 'vitest';
import { generateDictionaryEntryPoint } from './writeFetchDictionary';

describe('generateDictionaryEntryPoint', () => {
  it('fetches the live route under /_intlayer, on the page origin by default', () => {
    const entryPoint = generateDictionaryEntryPoint(
      'home',
      ['en'],
      '../dynamic_dictionary'
    );

    expect(entryPoint).toContain(
      "fetch(`${editor.liveSyncURL ?? ''}/_intlayer/dictionaries/home/en`)"
    );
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
});
