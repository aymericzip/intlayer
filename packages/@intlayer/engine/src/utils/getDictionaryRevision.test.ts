import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  getDictionaryRevision,
  withDictionaryRevision,
} from './getDictionaryRevision';

describe('getDictionaryRevision', () => {
  it('is stable for the same content and changes with it', () => {
    const dictionary = { key: 'home', content: { title: 'Hello' } };

    expect(getDictionaryRevision(dictionary)).toBe(
      getDictionaryRevision({ key: 'home', content: { title: 'Hello' } })
    );
    expect(getDictionaryRevision(dictionary)).not.toBe(
      getDictionaryRevision({ key: 'home', content: { title: 'Hi' } })
    );
  });

  it('ignores the previous revision', () => {
    const dictionary = { key: 'home', content: { title: 'Hello' } };

    expect(getDictionaryRevision({ ...dictionary, revision: 'previous' })).toBe(
      getDictionaryRevision(dictionary)
    );
  });
});

describe('withDictionaryRevision', () => {
  it('adds the revision only when live sync is enabled', () => {
    const dictionary = { key: 'home', content: { title: 'Hello' } };

    expect(withDictionaryRevision(dictionary, false)).toBe(dictionary);
    expect<Dictionary>(withDictionaryRevision(dictionary, true)).toEqual({
      ...dictionary,
      revision: getDictionaryRevision(dictionary),
    });
  });
});
