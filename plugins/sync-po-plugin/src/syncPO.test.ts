import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { writeContentDeclaration } from '@intlayer/engine/build';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from '@intlayer/types/plugin';
import { loadPO } from './loadPO';
import { syncPO } from './syncPO';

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

const FRENCH_CATALOG = `# Translator comment
msgid ""
msgstr ""
"Language: fr\\n"

#: src/Home.tsx:4
msgid "Hello"
msgstr "Bonjour"

msgid "Welcome %(name)s"
msgstr "Bienvenue %(name)s"
`;

const write = async (filePath: string, content: string) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(join(baseDir, filePath), content);
};

const read = (filePath: string) => readFile(join(baseDir, filePath), 'utf8');

const save = (dictionary: Dictionary, configuration: IntlayerConfig) =>
  writeContentDeclaration(dictionary, configuration, {
    unmergedDictionaries: {},
  });

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'sync-po-'));
  // The deprecation notice is not under test
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('syncPO', () => {
  it('stands for a content rule that keeps each file whole', async () => {
    const source = ({ locale }: { locale: string }) =>
      `./locales/${locale}/messages.po`;
    const plugin = await syncPO({ source });

    expect(plugin.name).toBe('sync-po');
    expect(plugin.contentRule).toEqual({ content: source, splitKeys: false });
  });

  it('reads the messages, and writes a change in place', async () => {
    await write('locales/fr/messages.po', FRENCH_CATALOG);
    const configuration = createConfiguration([
      await syncPO({
        source: ({ locale, key }) => `./locales/${locale}/${key}.po`,
      }),
    ]);

    const [messages] = await loadCatalogDictionaries(configuration);

    expect(messages).toMatchObject({
      key: 'messages',
      locale: 'fr',
      content: {
        Hello: 'Bonjour',
        // Left as text, as in v9
        'Welcome %(name)s': 'Bienvenue %(name)s',
      },
    });

    await save(
      {
        ...messages!,
        content: {
          ...(messages!.content as object),
          Hello: 'Salut',
        },
      } as Dictionary,
      configuration
    );

    expect(await read('locales/fr/messages.po')).toBe(
      FRENCH_CATALOG.replace('msgstr "Bonjour"', 'msgstr "Salut"')
    );
  });
});

describe('loadPO', () => {
  it('names `index` a file its path does not name', async () => {
    await write('locales/fr/messages.po', FRENCH_CATALOG);
    const configuration = createConfiguration([
      loadPO({ source: ({ locale }) => `./locales/${locale}/messages.po` }),
    ]);

    expect(await loadCatalogDictionaries(configuration)).toMatchObject([
      { key: 'index', locale: 'fr' },
    ]);
  });

  it('never writes to the files', async () => {
    await write('locales/fr/messages.po', FRENCH_CATALOG);
    const configuration = createConfiguration([
      await loadPO({
        source: ({ locale, key }) => `./locales/${locale}/${key}.po`,
      }),
    ]);

    const [messages] = await loadCatalogDictionaries(configuration);

    await expect(
      save(
        { ...messages!, content: { Hello: 'Salut' } } as Dictionary,
        configuration
      )
    ).rejects.toThrow('read-only');
    expect(await read('locales/fr/messages.po')).toBe(FRENCH_CATALOG);
  });
});
