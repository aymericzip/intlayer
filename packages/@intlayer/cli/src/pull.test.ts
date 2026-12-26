import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

const { state } = vi.hoisted(() => ({
  state: {
    configuration: undefined as unknown,
    localDictionaries: {} as Record<string, unknown[]>,
    distantDictionaries: [] as unknown[],
  },
}));

vi.mock('@intlayer/config/node', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/config/node')>()),
  getConfiguration: () => state.configuration,
}));
vi.mock('@intlayer/engine/cli', () => ({ logConfigDetails: () => {} }));
vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: () => state.localDictionaries,
}));
vi.mock('./utils/selectCmsEnvironment', () => ({
  selectCmsEnvironment: async () => {},
}));
vi.mock('./utils/checkAccess', () => ({
  checkCMSAuth: async () => true,
  getAuthenticatedAPI: async () => ({
    dictionary: {
      getDictionariesUpdateTimestamp: async () => ({
        // By dictionary id, as the backend answers
        data: { 'dictionary-id': { key: 'hero', updatedAt: Date.now() } },
      }),
      getDictionariesByKeys: async () => ({ data: state.distantDictionaries }),
    },
  }),
}));

const { pull } = await import('./pull');

let baseDir: string;

const readJSON = (filePath: string) =>
  JSON.parse(readFileSync(join(baseDir, filePath), 'utf8'));

const write = (filePath: string, content: unknown) => {
  mkdirSync(dirname(join(baseDir, filePath)), { recursive: true });
  writeFileSync(join(baseDir, filePath), JSON.stringify(content));
};

const createLocal = (
  filePath: string,
  locale: string
): Partial<Dictionary> => ({
  key: 'hero',
  location: 'hybrid',
  localId: `hero::local::${filePath}`,
  filePath,
  locale: locale as Dictionary['locale'],
});

beforeEach(() => {
  baseDir = mkdtempSync(join(tmpdir(), 'pull-'));
  state.configuration = {
    system: {
      baseDir,
      mainDir: join(baseDir, '.intlayer/main'),
      tempDir: join(baseDir, '.intlayer/tmp'),
      cacheDir: join(baseDir, '.intlayer/cache'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
    },
    internationalization: { locales: ['en', 'fr', 'de'], defaultLocale: 'en' },
    content: { rules: [{ format: 'next-intl' }] },
    build: { formatCommand: 'true' },
    dictionary: {},
    log: { mode: 'disabled' },
  } as unknown as IntlayerConfig;
  state.distantDictionaries = [
    {
      key: 'hero',
      content: {
        title: {
          $t: {
            en: {
              $insert: 'Hello {{name}}',
              $fields: ['name'],
            },
            fr: 'Bonjour',
            de: 'Hallo',
          },
        },
      },
    },
  ];
});

afterEach(() => {
  process.exitCode = 0;
  rmSync(baseDir, { recursive: true, force: true });
});

describe('pull', () => {
  it('fails the process when a dictionary cannot be fetched', async () => {
    state.localDictionaries = { hero: [createLocal('messages/en.json', 'en')] };
    state.distantDictionaries = [];

    expect(await pull()).toEqual([
      expect.objectContaining({ dictionaryKey: 'hero', status: 'error' }),
    ]);
    expect(process.exitCode).toBe(1);
  });

  it('writes the CMS content to each message file, in its format', async () => {
    write('messages/en.json', { hero: { title: 'Hi' }, nav: { home: 'Home' } });
    write('messages/fr.json', { hero: { title: 'Salut' } });
    state.localDictionaries = {
      hero: [
        createLocal('messages/en.json', 'en'),
        createLocal('messages/fr.json', 'fr'),
      ],
    };

    expect(await pull()).toEqual([
      expect.objectContaining({
        status: 'created',
        filePath: join(baseDir, 'messages/en.json'),
      }),
    ]);
    expect(readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hello {name}' },
      nav: { home: 'Home' },
    });
    expect(readJSON('messages/fr.json')).toEqual({
      hero: { title: 'Bonjour' },
    });
    // A locale the CMS added
    expect(readJSON('messages/de.json')).toEqual({ hero: { title: 'Hallo' } });
  });

  it('writes one locale to each per-locale declaration', async () => {
    const files = ['src/hero.en.content.json', 'src/hero.fr.content.json'];
    state.localDictionaries = {
      hero: [createLocal(files[0]!, 'en'), createLocal(files[1]!, 'fr')],
    };
    for (const [index, locale] of ['en', 'fr'].entries()) {
      write(files[index]!, { key: 'hero', locale, content: { title: 'Old' } });
    }

    await pull();

    expect(readJSON(files[1]!)).toMatchObject({
      key: 'hero',
      locale: 'fr',
      content: { title: 'Bonjour' },
    });
  });

  describe('with one record per locale', () => {
    /** Records `intlayer push` creates from the message files. */
    const createDistant = (locale: string, content: unknown) => ({
      id: `${locale}-id`,
      key: 'hero',
      locale,
      filePath: `messages/${locale}.json`,
      content,
    });

    beforeEach(() => {
      write('messages/en.json', { hero: { title: 'Hi', body: 'Text' } });
      write('messages/fr.json', { hero: { title: 'Salut' } });
      state.localDictionaries = {
        hero: [
          createLocal('messages/en.json', 'en'),
          createLocal('messages/fr.json', 'fr'),
        ],
      };
    });

    it('gives each file the content of its own record', async () => {
      state.distantDictionaries = [
        createDistant('en', { title: 'Hello', body: 'Text' }),
        createDistant('fr', { title: 'Bonjour' }),
      ];

      await pull();

      expect(readJSON('messages/en.json')).toEqual({
        hero: { title: 'Hello', body: 'Text' },
      });
      expect(readJSON('messages/fr.json')).toEqual({
        hero: { title: 'Bonjour' },
      });
      expect(existsSync(join(baseDir, 'messages/de.json'))).toBe(false);
    });

    it('leaves the files whose record is the same untouched', async () => {
      state.distantDictionaries = [
        createDistant('en', { title: 'Hi', body: 'Text' }),
        createDistant('fr', { title: 'Salut' }),
      ];

      expect(await pull()).toEqual([
        expect.objectContaining({ status: 'up-to-date' }),
      ]);
    });

    it('writes the translations added to the record of another locale', async () => {
      state.distantDictionaries = [
        createDistant('en', {
          title: { $t: { en: 'Hi', fr: 'Ignored', de: 'Hallo' } },
          body: { $t: { en: 'Text', fr: 'Texte' } },
        }),
        createDistant('fr', { title: 'Salut' }),
      ];

      await pull();

      expect(readJSON('messages/en.json')).toEqual({
        hero: { title: 'Hi', body: 'Text' },
      });
      // Its own record wins
      expect(readJSON('messages/fr.json')).toEqual({
        hero: { title: 'Salut', body: 'Texte' },
      });
      expect(readJSON('messages/de.json')).toEqual({
        hero: { title: 'Hallo' },
      });
    });
  });

  it('gives each variant the content of its own record', async () => {
    const variants = ['a', 'b'];
    const getPath = (variant: string) => `src/hero.${variant}.content.json`;

    for (const variant of variants) {
      write(getPath(variant), { key: 'hero', variant, content: { title: '' } });
    }
    state.localDictionaries = {
      hero: variants.map((variant) => ({
        key: 'hero',
        variant,
        location: 'hybrid',
        filePath: getPath(variant),
        localId: `hero::local::${getPath(variant)}`,
      })),
    };
    state.distantDictionaries = variants.toReversed().map((variant) => ({
      id: `${variant}-id`,
      key: 'hero',
      variant,
      content: { title: `Title ${variant}` },
    }));

    await pull();

    for (const variant of variants) {
      expect(readJSON(getPath(variant))).toMatchObject({
        variant,
        content: { title: `Title ${variant}` },
      });
    }
  });
});
