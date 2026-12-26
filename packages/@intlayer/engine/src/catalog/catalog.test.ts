import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { existsSync } from 'node:fs';
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FilePathPatternContext } from '@intlayer/types/filePathPattern';
import {
  getComponentContentLocation,
  getTranslationFiles,
} from '../contentRules/contentLocation';
import {
  type ContentRulePluginOptions,
  createContentRulePlugin,
} from '../syncPluginKit/createContentRulePlugin';
import { writeContentDeclaration } from '../writeContentDeclaration';
import { getEnginePlugins } from './getEnginePlugins';
import { loadCatalogDictionaries } from './loadCatalogDictionaries';

let baseDir: string;

const createConfiguration = (
  content: ContentRule[],
  overrides: Partial<IntlayerConfig> = {}
): IntlayerConfig =>
  ({
    system: {
      baseDir,
      cacheDir: join(baseDir, '.intlayer/cache'),
      tempDir: join(baseDir, '.intlayer/tmp'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
    },
    internationalization: {
      locales: ['en', 'fr', 'de'],
      defaultLocale: 'en',
    },
    content: {
      rules: content,
      exclude: ['**/node_modules/**', '**/.intlayer/**'],
    },
    dictionary: { location: 'hybrid' },
    log: { mode: 'disabled' },
    ...overrides,
  }) as unknown as IntlayerConfig;

const write = async (filePath: string, content: unknown) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(
    join(baseDir, filePath),
    typeof content === 'string'
      ? content
      : `${JSON.stringify(content, null, 2)}\n`
  );
};

const read = (filePath: string) => readFile(join(baseDir, filePath), 'utf8');
const readJSON = async (filePath: string) => JSON.parse(await read(filePath));

const save = (
  dictionary: Pick<Dictionary, 'key' | 'content'> & Partial<Dictionary>,
  configuration: IntlayerConfig
) =>
  writeContentDeclaration(dictionary as Dictionary, configuration, {
    unmergedDictionaries: {},
  });

const translation = (values: Record<string, unknown>) => ({
  $t: values,
});

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'catalog-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('loadCatalogDictionaries', () => {
  const loadKeys = async (content: ContentRule[]) =>
    (await loadCatalogDictionaries(createConfiguration(content)))
      .map(({ key, locale }) => `${key}:${locale}`)
      .sort();

  it('splits the namespaces of next-intl', async () => {
    await write('messages/en.json', {
      $schema: 'https://example.org',
      hero: { title: 'Hi {name}' },
      footer: { label: 'Bye' },
    });
    await write('messages/fr.json', { hero: { title: 'Salut {name}' } });

    const dictionaries = await loadCatalogDictionaries(
      createConfiguration([{ format: 'next-intl' }])
    );

    expect(dictionaries.map(({ key, locale }) => [key, locale])).toEqual([
      ['hero', 'en'],
      ['footer', 'en'],
      ['hero', 'fr'],
    ]);
    expect(dictionaries[0]).toMatchObject({
      filePath: 'messages/en.json',
      localId: 'hero::local::messages/en.json',
      location: 'hybrid',
      format: 'intlayer',
      content: { title: {} },
    });
    expect(dictionaries[0]).not.toHaveProperty('filled');
    expect(dictionaries[2]).toHaveProperty('filled', true);
  });

  it('names the dictionaries after the convention of each format', async () => {
    await write('src/locales/en/common.json', { a: 'a' });
    expect(await loadKeys([{ format: 'i18next' }])).toEqual(['common:en']);

    await write('i18n/en.json', { a: 'a' });
    expect(
      await loadKeys([{ format: 'i18next', content: '/i18n/{{locale}}.json' }])
    ).toEqual(['translation:en']);

    await write('src/i18n/en.json', { 'home.title': 'a', 'home.body': 'b' });
    expect(await loadKeys([{ format: 'react-intl' }])).toEqual(['home:en']);

    await write('src/locales/en/messages.po', 'msgid "a.b"\nmsgstr "Hi {n}"\n');
    expect(await loadKeys([{ format: 'lingui' }])).toEqual(['messages:en']);

    await write('shared/en.json', { title: 'a' });
    expect(
      await loadKeys([{ content: '/shared/{{locale}}.json', key: 'common' }])
    ).toEqual(['common:en']);
  });

  it('reads the ICU messages of a Lingui PO catalog', async () => {
    await write(
      'src/locales/en/messages.po',
      'msgid "n"\nmsgstr "{count, plural, one {# item} other {# items}}"\n'
    );

    const [dictionary] = await loadCatalogDictionaries(
      createConfiguration([{ format: 'lingui' }])
    );

    expect(dictionary?.content).toMatchObject({ n: {} });
  });

  it('skips a malformed file, and keeps the others', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });
    await write('messages/fr.json', '{ "hero": ');

    expect(await loadKeys([{ format: 'next-intl' }])).toEqual(['hero:en']);
  });
});

describe('writeContentDeclaration on message files', () => {
  it('only changes the messages that changed', async () => {
    const source = `{
  // Kept comment
  "nav": { "home": "Home" },
  "hero": {
    "title": "Hi {name}",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
`;
    await write('messages/en.jsonc', source);
    const configuration = createConfiguration([
      { format: 'next-intl', content: '/messages/{{locale}}.jsonc' },
    ]);
    const dictionaries = await loadCatalogDictionaries(configuration);
    const hero = dictionaries.find(({ key }) => key === 'hero')!;

    // Read then written as is
    expect((await save(hero, configuration)).status).toBe('up-to-date');
    expect(await read('messages/en.jsonc')).toBe(source);

    await save(
      {
        ...hero,
        content: { ...(hero.content as object), title: 'Hello' },
      },
      configuration
    );

    expect(await read('messages/en.jsonc')).toBe(
      source.replace('Hi {name}', 'Hello')
    );
  });

  it('refuses content the library cannot read, and keeps the file', async () => {
    const source = `{ "hero": { "count": "{count, number}" } }\n`;
    await write('messages/en.json', source);
    const configuration = createConfiguration([{ format: 'next-intl' }]);

    await expect(
      save(
        {
          key: 'hero',
          locale: 'en',
          filePath: 'messages/en.json',
          content: {
            // Read from the file: not reported
            count: '{count, number}',
            status: {
              $cond: { true: 'On', false: 'Off' },
            },
          },
        },
        configuration
      )
    ).rejects.toThrow(
      /messages\/en\.json: The `icu` messages of "hero" cannot hold:\n- hero\.status \(condition\): use a `select`/
    );
    expect(await read('messages/en.json')).toBe(source);
  });

  it('escapes the text written as an ICU message', async () => {
    const configuration = createConfiguration([{ format: 'next-intl' }]);

    await save(
      {
        key: 'hero',
        locale: 'en',
        filePath: 'messages/en.json',
        content: { title: "Press {Ctrl} or <b>, it's #1" },
      },
      configuration
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: "Press '{'Ctrl'}' or '<'b>, it's #1" },
    });
  });

  it('never replaces a malformed file', async () => {
    await write('messages/en.json', '{ "hero": ');

    await expect(
      save(
        { key: 'hero', content: { title: 'Hi' }, filePath: 'messages/en.json' },
        createConfiguration([{ format: 'next-intl' }])
      )
    ).rejects.toThrow('messages/en.json');
    expect(await read('messages/en.json')).toBe('{ "hero": ');
  });

  it('writes each locale of a multilingual dictionary to its file', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' }, nav: { a: 'b' } });
    await write('messages/fr.json', { nav: { a: 'c' } });

    await save(
      {
        key: 'hero',
        filePath: 'messages/en.json',
        content: { title: translation({ en: 'Hello', fr: 'Bonjour' }) },
      },
      createConfiguration([{ format: 'next-intl' }])
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hello' },
      nav: { a: 'b' },
    });
    expect(await readJSON('messages/fr.json')).toEqual({
      nav: { a: 'c' },
      hero: { title: 'Bonjour' },
    });
    // A missing translation is left to the fallback of the library
    expect(existsSync(join(baseDir, 'messages/de.json'))).toBe(false);
  });

  it('completes the other files with the translations of a one-locale dictionary', async () => {
    const french = { hero: { title: 'Salut', items: ['un', 'deux'] } };
    await write('messages/en.json', {
      hero: { title: 'Hi', body: 'Text', items: ['one', 'two'] },
    });
    await write('messages/fr.json', french);

    const { writtenPaths } = await save(
      {
        key: 'hero',
        locale: 'en',
        filePath: 'messages/en.json',
        content: {
          title: 'Hello',
          body: translation({ en: 'New text', fr: 'Texte' }),
          items: ['one', translation({ en: 'two', fr: 'DEUX' })],
        } as unknown as Dictionary['content'],
      },
      createConfiguration([{ format: 'next-intl' }])
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hello', body: 'New text', items: ['one', 'two'] },
    });
    expect(await readJSON('messages/fr.json')).toEqual({
      hero: { title: 'Salut', body: 'Texte', items: ['un', 'DEUX'] },
    });
    expect(writtenPaths).toEqual([
      join(baseDir, 'messages/en.json'),
      join(baseDir, 'messages/fr.json'),
    ]);
    expect(existsSync(join(baseDir, 'messages/de.json'))).toBe(false);
  });

  it('leaves the other files alone without translations', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });
    await write('messages/fr.json', { hero: { title: 'Salut' } });

    const { writtenPaths } = await save(
      {
        key: 'hero',
        locale: 'en',
        filePath: 'messages/en.json',
        content: { title: 'Hello' } as unknown as Dictionary['content'],
      },
      createConfiguration([{ format: 'next-intl' }])
    );

    expect(writtenPaths).toEqual([join(baseDir, 'messages/en.json')]);
  });

  it('keeps every update made at the same time', async () => {
    const configuration = createConfiguration([{ format: 'next-intl' }]);
    const keys = Array.from({ length: 30 }, (_, index) => `key-${index}`);

    await Promise.all(
      keys.map((key) =>
        save(
          {
            key,
            locale: 'en',
            filePath: 'messages/en.json',
            content: { a: key },
          },
          configuration
        )
      )
    );

    expect(Object.keys(await readJSON('messages/en.json')).sort()).toEqual(
      keys.sort()
    );
  });

  it.each([
    [
      { 'home.title': 'Hi', 'home.body': 'Text' },
      { 'home.title': 'Yo', 'home.body': 'Text' },
    ],
    [
      { home: { title: 'Hi', body: 'Text' } },
      { home: { title: 'Yo', body: 'Text' } },
    ],
  ])('keeps the shape of the react-intl ids: %o', async (source, expected) => {
    await write('src/i18n/en.json', source);

    await save(
      {
        key: 'home',
        locale: 'en',
        filePath: 'src/i18n/en.json',
        content: { title: 'Yo', body: 'Text' },
      },
      createConfiguration([{ format: 'react-intl' }])
    );

    expect(await readJSON('src/i18n/en.json')).toEqual(expected);
  });

  it('keeps the headers and comments of a PO file', async () => {
    const source = `msgid ""
msgstr ""
"Language: en\\n"

#. Shown on the home page
#: src/Home.tsx:3
msgid "home.title"
msgstr "Hi"

msgid "home.body"
msgstr "Text"
`;
    await write('src/locales/en/messages.po', source);
    const configuration = createConfiguration([{ format: 'lingui' }]);
    const [messages] = await loadCatalogDictionaries(configuration);

    expect((await save(messages!, configuration)).status).toBe('up-to-date');

    await save(
      {
        ...messages!,
        content: { ...(messages!.content as object), 'home.title': 'Hello' },
      },
      configuration
    );

    expect(await read('src/locales/en/messages.po')).toBe(
      source.replace('msgstr "Hi"', 'msgstr "Hello"')
    );
  });

  it('refuses to write a read-only file, or outside of the project', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });

    await expect(
      save(
        { key: 'hero', content: { title: 'Yo' }, filePath: 'messages/en.json' },
        createConfiguration([{ format: 'next-intl', readOnly: true }])
      )
    ).rejects.toThrow('read-only');
    await expect(
      save(
        { key: '../../evil', content: { title: 'Yo' } },
        createConfiguration([{ content: '/messages/{{locale}}/{{key}}.json' }])
      )
    ).rejects.toThrow();
  });

  it('puts a dictionary without file in the first rule that can hold it', async () => {
    const { path } = await save(
      { key: 'promo', content: { title: translation({ en: 'A', fr: 'B' }) } },
      createConfiguration([{ format: 'next-intl' }])
    );

    expect(relative(baseDir, path)).toBe('messages/en.json');
    expect(await readJSON('messages/fr.json')).toEqual({
      promo: { title: 'B' },
    });

    const { path: declarationPath } = await save(
      { key: 'promo', content: { title: 'A' } },
      createConfiguration([])
    );

    expect(relative(baseDir, declarationPath)).toBe(
      'intlayer-dictionaries/promo.content.json'
    );
  });
});

describe('getComponentContentLocation', () => {
  const locate = async (
    content: ContentRule[],
    key = 'hero',
    locale?: 'en' | 'fr'
  ) => {
    const {
      filePath,
      syntax: _syntax,
      ...location
    } = await getComponentContentLocation(
      {
        componentPath: join(baseDir, 'src/home/Hero.tsx'),
        componentName: 'Hero',
        key,
        locale,
      },
      createConfiguration(content)
    );

    return { path: relative(baseDir, filePath), ...location };
  };

  it('follows the most precise rule, or the fallback one', async () => {
    expect(await locate([])).toEqual({
      path: 'src/home/hero.content.js',
      isPerLocale: false,
      isCatalog: false,
    });
    expect(
      (
        await locate([
          { code: 'src/home/**', content: './{{componentName}}.content.json' },
          { code: 'src/**', format: 'next-intl' },
        ])
      ).path
    ).toBe('src/home/Hero.content.json');
  });

  it('writes declarations with the extension of the project', async () => {
    const projectRule: ContentRule = {
      code: '**/*',
      content: ({ componentName }) => `./${componentName}.i18n.ts`,
    };

    expect(await locate([projectRule])).toEqual({
      path: 'src/home/Hero.i18n.ts',
      isPerLocale: false,
      isCatalog: false,
    });
    // `{{extension}}` is the one of the project
    expect(
      (
        await locate([
          projectRule,
          { code: 'src/home/**', content: './{{fileName}}{{extension}}' },
        ])
      ).path
    ).toBe('src/home/hero.i18n.js');
  });

  it('gives each locale its file', async () => {
    const rules: ContentRule[] = [
      {
        code: 'src/**',
        content: ({ locale }) => `./${locale}/hero.json`,
        splitKeys: true,
      },
    ];

    expect(await locate(rules, 'hero', 'fr')).toEqual({
      path: 'src/home/fr/hero.json',
      isPerLocale: true,
      isCatalog: true,
    });
  });

  it('separates the module-scope dictionary', async () => {
    expect((await locate([], 'hero-module')).path).toBe(
      'src/home/hero.module.content.js'
    );
    expect(
      (
        await locate(
          [{ code: 'src/**', content: '/l/{{locale}}/{{componentName}}.json' }],
          'hero-module'
        )
      ).path
    ).toBe('l/en/HeroModule.json');
    expect(
      (await locate([{ code: 'src/**', format: 'next-intl' }], 'hero-module'))
        .path
    ).toBe('messages/en.json');
  });

  it('explains why a rule cannot receive a component', async () => {
    await expect(
      locate([{ code: 'src/**', format: 'lingui' }])
    ).rejects.toThrow("splitKeys: 'key-prefix'");
    await expect(
      locate([{ code: 'src/**', content: '/l/{{locale}}.json', key: 'common' }])
    ).rejects.toThrow('common');
    await expect(
      locate([{ code: 'src/**', format: 'next-intl', readOnly: true }])
    ).rejects.toThrow('readOnly');
  });

  it('writes to the catalog of Lingui when its ids are split', async () => {
    expect(
      (
        await locate([
          { code: 'src/**', format: 'lingui', splitKeys: 'key-prefix' },
        ])
      ).path
    ).toBe('src/locales/en/messages.po');
  });
});

describe('getTranslationFiles', () => {
  const listFiles = async (
    content: ContentRule[],
    filePath: string,
    fill?: Dictionary['fill']
  ) =>
    (
      await getTranslationFiles(
        { key: 'hero', filePath, fill },
        ['fr', 'de'],
        createConfiguration(content)
      )
    ).map(({ filePath: path, locales, isPerLocale }) => [
      relative(baseDir, path),
      locales,
      isPerLocale,
    ]);

  it('prefers the fill of the declaration, then the one of the rule', async () => {
    const rules: ContentRule[] = [
      {
        code: 'src/**',
        content: './{{fileName}}.content.ts',
        fill: './{{fileName}}.{{locale}}.content.json',
      },
    ];

    expect(await listFiles(rules, 'src/hero.content.ts')).toEqual([
      ['src/hero.fr.content.json', ['fr'], true],
      ['src/hero.de.content.json', ['de'], true],
    ]);
    expect(
      await listFiles(rules, 'src/hero.content.ts', './filled.content.json')
    ).toEqual([['src/filled.content.json', ['fr', 'de'], false]]);
    expect(
      await listFiles(rules, 'src/hero.content.ts', {
        fr: '/i18n/fr.content.json',
      })
    ).toEqual([['i18n/fr.content.json', ['fr'], true]]);
    expect(await listFiles(rules, 'src/hero.content.ts', false)).toEqual([]);
  });

  it('uses the file of each locale, or the same file', async () => {
    expect(
      await listFiles([{ format: 'next-intl' }], 'messages/en.json')
    ).toEqual([
      ['messages/fr.json', ['fr'], true],
      ['messages/de.json', ['de'], true],
    ]);
    expect(await listFiles([], 'src/hero.content.ts')).toEqual([
      ['src/hero.content.ts', ['fr', 'de'], false],
    ]);
  });

  it('puts a declaration of one locale next to the source', async () => {
    const files = await getTranslationFiles(
      { key: 'hero', filePath: 'src/hero.en.content.ts', locale: 'en' },
      ['fr'],
      createConfiguration([])
    );

    expect(files).toEqual([
      {
        filePath: join(baseDir, 'src/hero.fr.content.json'),
        locales: ['fr'],
        isPerLocale: true,
      },
    ]);
  });

  it('turns the fill of one locale off', async () => {
    expect(
      await listFiles(
        [{ format: 'next-intl', fill: { de: false } }],
        'messages/en.json'
      )
    ).toEqual([['messages/fr.json', ['fr'], true]]);
  });

  it('asks for a fill when the source cannot hold the translations', async () => {
    const readOnlyRule: ContentRule = { format: 'next-intl', readOnly: true };

    await expect(listFiles([readOnlyRule], 'messages/en.json')).rejects.toThrow(
      'fill'
    );
    expect(
      await listFiles(
        [{ ...readOnlyRule, fill: '/translated/{{locale}}.json' }],
        'messages/en.json'
      )
    ).toEqual([
      ['translated/fr.json', ['fr'], true],
      ['translated/de.json', ['de'], true],
    ]);
    await expect(
      listFiles([{ content: '/messages/en.json' }], 'messages/en.json')
    ).rejects.toThrow('single locale');
  });
});

describe('catalog write-back', () => {
  const runAfterBuild = async (
    configuration: IntlayerConfig,
    otherSource: Partial<Dictionary> | undefined,
    content: Dictionary['content']
  ) => {
    const dictionaries = await loadCatalogDictionaries(configuration);
    const [plugin] = await getEnginePlugins(configuration);

    await plugin!.afterBuild!({
      configuration,
      dictionaries: {
        unmergedDictionaries: {
          hero: {
            dictionaryPath: '',
            dictionaries: [
              ...dictionaries,
              ...(otherSource
                ? [{ key: 'hero', content: {}, ...otherSource }]
                : []),
            ],
          },
        },
        mergedDictionaries: {
          hero: { dictionary: { key: 'hero', content } },
        },
      },
    });
  };

  it('receives what another source changed, not its other fields', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });
    await write('messages/fr.json', { hero: { title: 'Salut' } });

    await runAfterBuild(
      createConfiguration([{ format: 'next-intl' }]),
      { location: 'local' },
      {
        title: translation({ en: 'Hello', fr: 'Salut' }),
        otherOnly: translation({ en: 'x', fr: 'y' }),
      }
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hello' },
    });
    expect(await readJSON('messages/fr.json')).toEqual({
      hero: { title: 'Salut' },
    });
  });

  it('keeps an edit of the file over its older CMS copy', async () => {
    await write('messages/en.json', { hero: { title: 'Edited' } });

    await runAfterBuild(
      createConfiguration([{ format: 'next-intl' }]),
      {
        location: 'remote',
        locale: 'en' as Dictionary['locale'],
        content: { title: 'Pushed' },
      },
      { title: translation({ en: 'Pushed' }) }
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Edited' },
    });
  });

  it('leaves a message out of the locales that do not translate it', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' } });
    await write('messages/fr.json', { hero: { title: 'Salut' } });
    const configuration = createConfiguration([{ format: 'next-intl' }]);

    await writeContentDeclaration(
      {
        key: 'hero',
        filePath: 'messages/en.json',
        content: {
          title: translation({ en: 'Hi', fr: 'Salut' }),
          items: { $plural: { other: translation({ en: 'Many' }) } },
        },
      } as unknown as Dictionary,
      configuration,
      { unmergedDictionaries: {} }
    );

    expect(await readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hi', items: '{count, plural, other {Many}}' },
    });
    expect(await readJSON('messages/fr.json')).toEqual({
      hero: { title: 'Salut' },
    });
  });

  it('does not touch a file that is the only source', async () => {
    await write('messages/en.json', '{"hero":{"title":"Hi { name }"}}');
    const { mtimeMs } = await stat(join(baseDir, 'messages/en.json'));

    await runAfterBuild(
      createConfiguration([{ format: 'next-intl' }]),
      undefined,
      { title: 'Other' }
    );

    expect((await stat(join(baseDir, 'messages/en.json'))).mtimeMs).toBe(
      mtimeMs
    );
  });
});

describe('adapter rules', () => {
  it('loads the entries and writes back the changed ones only', async () => {
    const writeEntry = vi.fn();
    const store: Record<string, Record<string, unknown>> = {
      en: { title: 'Hi {name}' },
      fr: { title: 'Salut {name}' },
    };
    const configuration = createConfiguration([
      {
        name: 'platform',
        format: 'icu',
        content: {
          list: async () =>
            (['en', 'fr'] as const).map((locale) => ({
              key: 'hero',
              locale,
              uri: `platform://${locale}`,
            })),
          read: async ({ locale }) => store[locale as string],
          write: writeEntry,
        },
      },
    ]);
    const [plugin] = await getEnginePlugins(configuration);
    const dictionaries = await plugin!.loadDictionaries!({ configuration });

    expect(plugin!.name).toBe('platform');
    expect(dictionaries.map(({ locale }) => locale)).toEqual(['en', 'fr']);

    await plugin!.afterBuild!({
      configuration,
      dictionaries: {
        unmergedDictionaries: { hero: { dictionaryPath: '', dictionaries } },
        mergedDictionaries: {
          hero: {
            dictionary: {
              key: 'hero',
              content: {
                title: translation({
                  en: (dictionaries[0]!.content as { title: unknown }).title,
                  fr: 'Bonjour',
                }),
              },
            },
          },
        },
      },
    });

    expect(writeEntry).toHaveBeenCalledTimes(1);
    expect(writeEntry.mock.calls[0]?.slice(0, 2)).toEqual([
      { key: 'hero', locale: 'fr' },
      { title: 'Bonjour' },
    ]);
  });
});

describe('deprecated sync plugins', () => {
  const load = async (plugin: ContentRulePluginOptions) => {
    const configuration = createConfiguration([], {
      plugins: [createContentRulePlugin(plugin)],
    });

    return (await loadCatalogDictionaries(configuration))
      .map(({ key, locale, location }) => `${key}:${locale}:${location}`)
      .sort();
  };

  it('keep the dictionaries of v9', async () => {
    await write('messages/en.json', { hero: { title: 'Hi' }, nav: { a: 'b' } });
    await write('messages/fr/home.json', { title: 'Salut' });

    const flat = ({ locale }: FilePathPatternContext) =>
      `./messages/${locale}.json`;

    expect(await load({ name: 'sync-json', source: flat })).toEqual([
      'hero:en:hybrid',
      'nav:en:hybrid',
    ]);
    expect(
      await load({ name: 'sync-json', source: flat, splitKeys: false })
    ).toEqual(['index:en:hybrid']);
    expect(
      await load({
        name: 'sync-json',
        source: ({ locale, key }) => `./messages/${locale}/${key}.json`,
        location: 'local',
      })
    ).toEqual(['home:fr:local']);
  });

  it('cannot share a file with a rule', async () => {
    await expect(
      loadCatalogDictionaries(
        createConfiguration([{ format: 'next-intl' }], {
          plugins: [
            createContentRulePlugin({
              name: 'sync-json',
              source: ({ locale }) => `./messages/${locale}.json`,
            }),
          ],
        })
      )
    ).rejects.toThrow('remove the plugin');
  });

  it('name the rule that replaces them, once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const plugin = createContentRulePlugin({
      name: 'load-json',
      source: ({ locale }) => `./legacy/${locale}.json`,
      isReadOnly: true,
    });

    for (let attempt = 0; attempt < 2; attempt++) {
      await loadCatalogDictionaries(
        createConfiguration([], {
          plugins: [plugin],
          log: { mode: 'default' } as IntlayerConfig['log'],
        })
      );
    }

    const messages = warn.mock.calls.flat().join('\n');

    expect(messages.match(/deprecated/g)).toHaveLength(1);
    expect(messages).toContain(
      '{"content":"./legacy/{{locale}}.json","readOnly":true}'
    );
    warn.mockRestore();
  });
});
