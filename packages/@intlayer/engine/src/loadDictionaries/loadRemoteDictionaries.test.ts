import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

/** Copies stored by the build, by key. */
let storedRecord: Record<string, Dictionary[]> = {};

const getDictionariesUpdateTimestamp = vi.fn(async () => ({
  data: {
    'remote-home': { key: 'home', updatedAt: 200 },
    'remote-about': { key: 'about', updatedAt: 200 },
  },
}));

const fetchDistantDictionaries = vi.fn(
  async ({ dictionaryKeys }: { dictionaryKeys: string[] }) =>
    dictionaryKeys.map((key) => ({
      key,
      id: `remote-${key}`,
      updatedAt: 200,
      content: 'fetched',
    }))
);

vi.mock('@intlayer/entry/remote', () => ({
  getRemoteDictionaries: () => storedRecord,
}));

vi.mock('./remoteDictionaryClient', () => ({
  createRemoteDictionaryClient: () => ({ getDictionariesUpdateTimestamp }),
  fetchDistantDictionaries,
}));

const { loadRemoteDictionaries } = await import('./loadRemoteDictionaries');

const configuration = {
  auth: { clientId: 'client', clientSecret: 'secret' },
  studio: { enabled: true },
} as unknown as IntlayerConfig;

const createDictionary = (key: string, updatedAt: number, content: string) =>
  ({ key, id: `remote-${key}`, updatedAt, content }) as unknown as Dictionary;

const getRequestedKeys = () =>
  fetchDistantDictionaries.mock.calls.map(
    ([{ dictionaryKeys }]) => dictionaryKeys
  );

describe('loadRemoteDictionaries', () => {
  beforeEach(() => {
    storedRecord = {};
    fetchDistantDictionaries.mockClear();
  });

  it('fetches every dictionary without any copy', async () => {
    await loadRemoteDictionaries(configuration);

    expect(getRequestedKeys()).toEqual([['about', 'home']]);
  });

  it('fetches only the dictionaries changed since the known copies', async () => {
    const dictionaries = await loadRemoteDictionaries(
      configuration,
      undefined,
      {
        knownDictionaries: [
          createDictionary('home', 200, 'known'),
          createDictionary('about', 100, 'outdated'),
        ],
      }
    );

    expect(getRequestedKeys()).toEqual([['about']]);
    expect(
      dictionaries.map(({ key, content }) => [key, content as unknown])
    ).toEqual([
      ['home', 'known'],
      ['about', 'fetched'],
    ]);
  });

  it('prefers the known copies over those stored by the build', async () => {
    storedRecord = {
      home: [createDictionary('home', 100, 'stored')],
      about: [createDictionary('about', 200, 'stored')],
    };

    const dictionaries = await loadRemoteDictionaries(
      configuration,
      undefined,
      { knownDictionaries: [createDictionary('home', 200, 'known')] }
    );

    expect(getRequestedKeys()).toEqual([[]]);
    expect(dictionaries.map(({ content }) => content as unknown)).toEqual([
      'known',
      'stored',
    ]);
  });
});
