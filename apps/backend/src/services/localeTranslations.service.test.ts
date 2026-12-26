import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import type { Dictionary } from '@/types/dictionary.types';

const mocks = vi.hoisted(() => ({
  findLocaleDictionaries: vi.fn(),
  createDictionary: vi.fn(),
  updateDictionaryById: vi.fn(),
}));

vi.mock('@services/dictionary.service', () => ({
  ...mocks,
  incrementVersion: () => 'v2',
}));

const { saveLocaleTranslations } = await import('./localeTranslations.service');

const createDictionary = (
  locale: string,
  content: unknown,
  overrides: object = {}
): Dictionary =>
  ({
    id: `${locale}-id`,
    key: 'hero',
    locale,
    location: 'hybrid',
    projectIds: ['project'],
    content: new Map([['v1', { content }]]),
    ...overrides,
  }) as unknown as Dictionary;

const english = createDictionary(
  'en',
  {
    title: 'Hello',
    body: 'Text',
    hi: { $insert: 'Hi {{name}}', $fields: ['name'] },
  },
  {
    filePath: 'messages/en.json',
    messageFile: { localeFilePaths: { fr: 'messages/fr.json' } },
  }
);

const save = (options: object) =>
  saveLocaleTranslations({
    sourceDictionary: english,
    sourceLocale: 'en' as Locale,
    targetLocales: ['fr'] as Locale[],
    translations: {},
    ...options,
  });

/** Content written to the updated dictionary. */
const getUpdatedContent = () =>
  mocks.updateDictionaryById.mock.calls[0]?.[1].content.get('v2').content;

describe('saveLocaleTranslations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createDictionary.mockImplementation(async (data: object) => data);
    mocks.updateDictionaryById.mockResolvedValue({});
  });

  it('creates the dictionary of a locale, with the path of its file', async () => {
    mocks.findLocaleDictionaries.mockResolvedValue([english]);

    const updates = await save({ translations: { fr: { title: 'Bonjour' } } });

    expect(updates).toMatchObject([{ status: 'ADDED' }]);
    expect(mocks.createDictionary.mock.calls[0]?.[0]).toMatchObject({
      key: 'hero',
      locale: 'fr',
      filePath: 'messages/fr.json',
      messageFile: { localeFilePaths: { en: 'messages/en.json' } },
      content: new Map([['v1', { content: { title: 'Bonjour' } }]]),
    });
    expect(mocks.updateDictionaryById).not.toHaveBeenCalled();
  });

  it('fills what is missing and keeps the existing translations', async () => {
    mocks.findLocaleDictionaries.mockResolvedValue([
      english,
      createDictionary('fr', { title: 'Salut' }),
    ]);

    await save({
      translations: {
        fr: {
          title: 'Bonjour',
          hi: { $insert: 'Salut {{name}}', $fields: ['name'] },
        },
      },
    });

    expect(mocks.updateDictionaryById.mock.calls[0]?.[0]).toBe('fr-id');
    expect(getUpdatedContent()).toEqual({
      title: 'Salut',
      hi: { $insert: 'Salut {{name}}', $fields: ['name'] },
    });
  });

  it('replaces them in a review, never the source', async () => {
    mocks.findLocaleDictionaries.mockResolvedValue([
      english,
      createDictionary('fr', { title: 'Salut', body: 'Texte' }),
    ]);

    await save({
      targetLocales: ['en', 'fr'],
      translations: { fr: { title: 'Bonjour' } },
      shouldOverwrite: true,
    });

    expect(getUpdatedContent()).toEqual({ title: 'Bonjour', body: 'Texte' });
    expect(mocks.updateDictionaryById).toHaveBeenCalledTimes(1);
  });

  it('replaces the translations of an edited source', async () => {
    mocks.findLocaleDictionaries.mockResolvedValue([
      english,
      createDictionary('fr', { title: 'Vieux', body: 'Texte' }),
    ]);

    await save({
      editedContent: { title: { $t: { en: 'Hello', fr: 'Neuf' } } },
    });

    expect(getUpdatedContent()).toEqual({ title: 'Neuf', body: 'Texte' });
  });

  it('writes nothing when nothing changed', async () => {
    mocks.findLocaleDictionaries.mockResolvedValue([
      english,
      createDictionary('fr', { title: 'Salut' }),
    ]);

    expect(await save({ translations: { fr: { title: 'X' } } })).toEqual([]);
  });
});
