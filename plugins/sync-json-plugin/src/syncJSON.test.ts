import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  mergeDictionaries,
  normalizeDictionaries,
} from '@intlayer/core/dictionaryManipulator';
import { t } from '@intlayer/core/transpiler';
import { writeContentDeclaration } from '@intlayer/engine/build';
import {
  loadCatalogDictionaries,
  runAfterBuild,
} from '@intlayer/engine/catalog';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from '@intlayer/types/plugin';
import { loadJSON } from './loadJSON';
import { syncJSON } from './syncJSON';

let baseDir: string;

const createConfiguration = (plugins: Plugin[]): IntlayerConfig =>
  ({
    system: {
      baseDir,
      cacheDir: join(baseDir, '.intlayer/cache'),
      tempDir: join(baseDir, '.intlayer/tmp'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
    },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    content: {
      rules: [],
      exclude: ['**/node_modules/**', '**/.intlayer/**'],
      codeDirectories: [],
    },
    plugins,
    dictionary: { location: 'hybrid' },
    log: { mode: 'disabled' },
  }) as unknown as IntlayerConfig;

const write = async (filePath: string, content: unknown) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(
    join(baseDir, filePath),
    `${JSON.stringify(content, null, 2)}\n`
  );
};

const readJSON = async (filePath: string) =>
  JSON.parse(await readFile(join(baseDir, filePath), 'utf8'));

const save = (dictionary: Dictionary, configuration: IntlayerConfig) =>
  writeContentDeclaration(dictionary, configuration, {
    unmergedDictionaries: {},
  });

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'sync-json-'));
  // The deprecation notice is not under test
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('syncJSON', () => {
  it('stands for a content rule', async () => {
    const source = ({ locale }: { locale: string }) =>
      `./messages/${locale}.json`;
    const plugin = await syncJSON({
      source,
      format: 'icu',
      splitKeys: 'key-prefix',
      priority: 2,
      location: 'plugin-next-intl',
    });

    expect(plugin.name).toBe('sync-json');
    expect(plugin.contentRule).toEqual({
      content: source,
      format: 'icu',
      splitKeys: 'key-prefix',
      priority: 2,
      name: 'plugin-next-intl',
    });
  });

  it('keeps a dictionary location as a location', async () => {
    const plugin = await syncJSON({
      source: ({ locale }) => `./messages/${locale}.json`,
      location: 'local',
    });

    expect(plugin.contentRule).toMatchObject({ location: 'local' });
  });

  it('reads the files, and writes the changes back', async () => {
    await write('messages/en.json', {
      hero: { title: 'Hi {name}' },
      nav: { home: 'Home' },
    });
    await write('messages/fr.json', {
      hero: { title: 'Salut {name}' },
      nav: { home: 'Accueil' },
    });
    const configuration = createConfiguration([
      await syncJSON({
        source: ({ locale }) => `./messages/${locale}.json`,
        format: 'icu',
      }),
    ]);

    const dictionaries = await loadCatalogDictionaries(configuration);

    expect(
      dictionaries.map(({ key, locale }) => `${key}:${locale}`).sort()
    ).toEqual(['hero:en', 'hero:fr', 'nav:en', 'nav:fr']);

    const frenchHero = dictionaries.find(
      ({ key, locale }) => key === 'hero' && locale === 'fr'
    )!;

    await save(
      {
        ...frenchHero,
        content: {
          title: { nodeType: 'insertion', insertion: 'Bonjour {{name}}' },
        },
      } as Dictionary,
      configuration
    );

    expect(await readJSON('messages/fr.json')).toEqual({
      hero: { title: 'Bonjour {name}' },
      nav: { home: 'Accueil' },
    });
    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hi {name}' },
      nav: { home: 'Home' },
    });
  });
});

describe('v9 behaviour', () => {
  it.each([
    ['in the project', 'app/messages'],
    ['outside of the project', 'shared'],
  ])('reads and writes an absolute path %s', async (_label, directory) => {
    const rootDir = baseDir;
    await write(`${directory}/en.json`, { hero: { title: 'Hi' } });
    baseDir = join(rootDir, 'app');
    const configuration = createConfiguration([
      await syncJSON({
        source: ({ locale }) => join(rootDir, directory, `${locale}.json`),
      }),
    ]);
    const [hero] = await loadCatalogDictionaries(configuration);
    baseDir = rootDir;

    expect(hero).toMatchObject({ key: 'hero', content: { title: 'Hi' } });

    await save(
      { ...hero!, content: { title: 'Hello' } } as Dictionary,
      configuration
    );

    expect(await readJSON(`${directory}/en.json`)).toEqual({
      hero: { title: 'Hello' },
    });
  });

  it('copies the keys of the other sources, and creates missing files', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' }, nav: { a: 'A' } });
    const configuration = createConfiguration([
      await syncJSON({ source: ({ locale }) => `./messages/${locale}.json` }),
    ]);
    const hero = (await loadCatalogDictionaries(configuration)).find(
      ({ key }) => key === 'hero'
    )!;
    const declaration = {
      key: 'hero',
      localId: 'hero::local::src/hero.content.ts',
      filePath: 'src/hero.content.ts',
      content: { button: t({ en: 'Buy', fr: 'Acheter' }) },
    } as unknown as Dictionary;
    const sources = [hero, declaration];

    await runAfterBuild(
      {
        unmergedDictionaries: {
          hero: { dictionaryPath: '', dictionaries: sources },
        },
        mergedDictionaries: {
          hero: {
            dictionary: mergeDictionaries(
              normalizeDictionaries(sources, configuration)
            ),
          },
        },
      },
      configuration
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hi', button: 'Buy' },
      nav: { a: 'A' },
    });
    expect(await readJSON('messages/fr.json')).toEqual({
      hero: { button: 'Acheter' },
    });
  });

  it('reads JS and TS message files, and never replaces them', async () => {
    const source = `const title: string = 'Hi';\n\nexport default { title };\n`;
    await mkdir(join(baseDir, 'messages/en'), { recursive: true });
    await writeFile(join(baseDir, 'messages/en/hero.ts'), source);
    const configuration = createConfiguration([
      await syncJSON({
        source: ({ locale, key }) => `./messages/${locale}/${key}.ts`,
      }),
    ]);
    const [hero] = await loadCatalogDictionaries(configuration);

    expect(hero).toMatchObject({
      key: 'hero',
      locale: 'en',
      content: { title: 'Hi' },
    });
    await expect(
      save({ ...hero!, content: { title: 'Yo' } } as Dictionary, configuration)
    ).rejects.toThrow('read-only');
    expect(await readFile(join(baseDir, 'messages/en/hero.ts'), 'utf8')).toBe(
      source
    );
  });

  it('accepts two plugins on the same files', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });
    const source = ({ locale }: { locale: string }) =>
      `./messages/${locale}.json`;
    const configuration = createConfiguration([
      loadJSON({ source, format: 'icu' }),
      await syncJSON({ source, format: 'i18next' }),
    ]);

    expect(await loadCatalogDictionaries(configuration)).toHaveLength(1);
  });

  it('names `index` a file that is not split nor named', async () => {
    await write('messages/en/app.json', { title: 'Hi' });
    const configuration = createConfiguration([
      await syncJSON({
        source: ({ locale }) => `./messages/${locale}/app.json`,
        splitKeys: false,
      }),
    ]);

    expect(await loadCatalogDictionaries(configuration)).toMatchObject([
      { key: 'index', content: { title: 'Hi' } },
    ]);
  });
});

describe('loadJSON', () => {
  it('only reads the files of its locale', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });
    await write('messages/fr.json', { hero: { title: 'Salut' } });
    const configuration = createConfiguration([
      loadJSON({
        source: ({ locale }) => `./messages/${locale}.json`,
        locale: 'fr',
      }),
    ]);

    expect(await loadCatalogDictionaries(configuration)).toMatchObject([
      { key: 'hero', locale: 'fr', content: { title: 'Salut' } },
    ]);
  });

  it('reads the files without ever writing to them', async () => {
    await write('legacy/en.json', { hero: { title: 'Hi' } });
    const configuration = createConfiguration([
      await loadJSON({ source: ({ locale }) => `./legacy/${locale}.json` }),
    ]);

    const [hero] = await loadCatalogDictionaries(configuration);

    expect(hero).toMatchObject({ key: 'hero', locale: 'en' });
    await expect(
      save({ ...hero!, content: { title: 'Yo' } } as Dictionary, configuration)
    ).rejects.toThrow('read-only');
    expect(await readJSON('legacy/en.json')).toEqual({ hero: { title: 'Hi' } });
  });
});
