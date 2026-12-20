import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { buildConfigurationFields } from '@intlayer/config/node';
import type {
  CustomIntlayerConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import { getContentFileMatcher } from './contentFiles';
import { handleContentDeclarationFilesChange } from './handleContentDeclarationFileChange';
import { handleUnlinkedContentDeclarationFile } from './handleUnlinkedContentDeclarationFile';
import { prepareIntlayer } from './prepareIntlayer';

/**
 * The content rules through the whole build: message files and `.content`
 * files read by `prepareIntlayer`, then kept in sync by the watcher handlers.
 */

let baseDir: string;

/** The `intlayer` package of the workspace, that content files import. */
const INTLAYER_PACKAGE_DIRECTORY = resolve(
  dirname(createRequire(import.meta.url).resolve('intlayer')),
  '../..'
);

const getConfiguration = (
  customConfiguration: CustomIntlayerConfig
): IntlayerConfig =>
  buildConfigurationFields(
    {
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      log: { mode: 'disabled' },
      editor: { enabled: false },
      ...customConfiguration,
    } as CustomIntlayerConfig,
    baseDir
  );

const write = async (filePath: string, content: unknown) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(
    join(baseDir, filePath),
    typeof content === 'string'
      ? content
      : `${JSON.stringify(content, null, 2)}\n`
  );
};

/** Built dictionary, as the application imports it. */
const readBuilt = async (configuration: IntlayerConfig, key: string) =>
  JSON.parse(
    await readFile(
      join(configuration.system.dictionariesDir, `${key}.json`),
      'utf8'
    )
  );

/**
 * Content of each locale of a built dictionary: the build may hoist the
 * translations of every field to the root.
 */
const readBuiltLocales = async (
  configuration: IntlayerConfig,
  key: string
): Promise<Record<string, Record<string, unknown>>> => {
  const { content } = await readBuilt(configuration, key);

  return content?.nodeType === 'translation'
    ? content.translation
    : { all: content };
};

const build = (configuration: IntlayerConfig) =>
  prepareIntlayer(configuration, { forceRun: true, format: ['esm'] });

const translation = (values: Record<string, unknown>) => ({
  nodeType: 'translation',
  translation: values,
});

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'content-rules-pipeline-'));
  await write('package.json', { name: 'fixture', private: true });
  await mkdir(join(baseDir, 'node_modules'));
  await symlink(
    INTLAYER_PACKAGE_DIRECTORY,
    join(baseDir, 'node_modules/intlayer'),
    'junction'
  );
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('next-intl message files next to .content files', () => {
  let configuration: IntlayerConfig;

  beforeEach(async () => {
    await write('messages/en.json', {
      hero: { title: 'Hello {name}' },
      nav: { home: 'Home' },
    });
    await write('messages/fr.json', {
      hero: { title: 'Bonjour {name}' },
      nav: { home: 'Accueil' },
    });
    await write('src/app.content.json', {
      key: 'app',
      content: { title: translation({ en: 'App', fr: 'Appli' }) },
    });

    configuration = getConfiguration({
      content: [{ format: 'next-intl' }, {}],
    });
  });

  it('builds a dictionary per namespace, every locale merged', async () => {
    await build(configuration);

    expect(await readBuiltLocales(configuration, 'hero')).toMatchObject({
      en: { title: { nodeType: 'insertion', insertion: 'Hello {{name}}' } },
      fr: { title: { nodeType: 'insertion', insertion: 'Bonjour {{name}}' } },
    });
    expect(await readBuiltLocales(configuration, 'nav')).toEqual({
      en: { home: 'Home' },
      fr: { home: 'Accueil' },
    });
    expect(await readBuiltLocales(configuration, 'app')).toEqual({
      en: { title: 'App' },
      fr: { title: 'Appli' },
    });
  });

  it('tells the watcher which files are content', async () => {
    const { getFileType, directories } =
      await getContentFileMatcher(configuration);

    expect(getFileType(join(baseDir, 'messages/en.json'))).toBe('catalog');
    expect(getFileType(join(baseDir, 'src/app.content.json'))).toBe(
      'declaration'
    );
    expect(getFileType(join(baseDir, 'src/App.tsx'))).toBeUndefined();
    expect(getFileType(join(baseDir, 'package.json'))).toBeUndefined();
    expect(directories.length).toBeGreaterThan(0);
  });

  it('rebuilds a namespace when its message file changes', async () => {
    await build(configuration);

    await write('messages/fr.json', {
      hero: { title: 'Salut {name}' },
      nav: { home: 'Accueil' },
    });
    await handleContentDeclarationFilesChange(
      [join(baseDir, 'messages/fr.json')],
      configuration
    );

    expect(
      (await readBuiltLocales(configuration, 'hero')).fr?.title
    ).toMatchObject({ insertion: 'Salut {{name}}' });
  });

  it('adds a namespace added to a message file', async () => {
    await build(configuration);

    await write('messages/en.json', {
      hero: { title: 'Hello {name}' },
      nav: { home: 'Home' },
      footer: { copyright: 'All rights reserved' },
    });
    await handleContentDeclarationFilesChange(
      [join(baseDir, 'messages/en.json')],
      configuration
    );

    expect(await readBuiltLocales(configuration, 'footer')).toEqual({
      en: { copyright: 'All rights reserved' },
    });
  });

  it('drops the locale of a removed message file', async () => {
    await build(configuration);

    await rm(join(baseDir, 'messages/fr.json'));
    await handleUnlinkedContentDeclarationFile(
      join(baseDir, 'messages/fr.json'),
      configuration
    );

    expect(Object.keys(await readBuiltLocales(configuration, 'hero'))).toEqual([
      'en',
    ]);
  });
});

describe('i18next namespaces', () => {
  it('builds a dictionary per namespace file, plural keys kept', async () => {
    await write('src/locales/en/common.json', {
      save: 'Save',
      item_one: '{{count}} item',
      item_other: '{{count}} items',
    });
    await write('src/locales/fr/common.json', {
      save: 'Enregistrer',
      item_one: '{{count}} élément',
      item_other: '{{count}} éléments',
    });
    const configuration = getConfiguration({ content: { format: 'i18next' } });

    await build(configuration);

    const common = await readBuiltLocales(configuration, 'common');

    expect(common.en?.save).toBe('Save');
    expect(common.fr?.save).toBe('Enregistrer');
    // Kept as the suffixed keys i18next resolves a count against
    expect(common.fr).toMatchObject({
      item_one: { nodeType: 'insertion', insertion: '{{count}} élément' },
      item_other: { nodeType: 'insertion', insertion: '{{count}} éléments' },
    });
  });
});

describe('restricted declarations', () => {
  it('only reads the .content files the rules name', async () => {
    await write('src/kept.content.json', {
      key: 'kept',
      content: { title: 'Kept' },
    });
    await write('legacy/ignored.content.json', {
      key: 'ignored',
      content: { title: 'Ignored' },
    });
    const configuration = getConfiguration({
      content: [{ content: '/src/**/*.content.*' }],
    });

    await build(configuration);

    expect((await readBuiltLocales(configuration, 'kept')).en).toEqual({
      title: 'Kept',
    });
    await expect(readBuilt(configuration, 'ignored')).rejects.toThrow();
  });
});

describe('sync between sources', () => {
  const MESSAGES = `{
  "hero": {
    "title": "Hello { name }",
    "items": "{count, plural, one {# item} other {# items}}"
  },
  "nav": { "home": "Home" }
}
`;
  const read = (filePath: string) => readFile(join(baseDir, filePath), 'utf8');

  it('leaves the files of every format as they are, build after build', async () => {
    const files = {
      'messages/en.json': MESSAGES,
      'locales/en/common.json':
        '{"greeting":"Hi {{ name }}","item_one":"{{count}} item","item_other":"{{count}} items","link":"$t(greeting)"}',
      'i18n/en.json':
        '{ "cart": { "car": "car | cars", "hi": "Hi {name}" } }\n',
      'po/en/messages.po':
        'msgid ""\nmsgstr ""\n"Language: en\\n"\n\n#: src/App.tsx:3\nmsgid "Save {name}"\nmsgstr "Save {name}"\n',
    };
    for (const [filePath, content] of Object.entries(files)) {
      await write(filePath, content);
    }
    const configuration = getConfiguration({
      content: [
        { format: 'next-intl' },
        { format: 'i18next', content: '/locales/{{locale}}/{{key}}.json' },
        { format: 'vue-i18n', content: '/i18n/{{locale}}.json' },
        { format: 'lingui', content: '/po/{{locale}}/{{key}}.po' },
      ],
    });

    await build(configuration);
    await build(configuration);

    for (const [filePath, content] of Object.entries(files)) {
      expect(await read(filePath), filePath).toBe(content);
    }
    expect((await readBuiltLocales(configuration, 'cart')).en).toHaveProperty(
      'car'
    );
  });

  it('writes a `.content` file with a higher priority to the message file', async () => {
    await write('messages/en.json', MESSAGES);
    await write('src/hero.content.json', {
      key: 'hero',
      priority: 10,
      content: {
        title: translation({
          en: { nodeType: 'insertion', insertion: 'Welcome {{name}}' },
        }),
      },
    });
    const configuration = getConfiguration({
      content: [{ format: 'next-intl' }, {}],
    });

    await build(configuration);

    const synced = MESSAGES.replace('Hello { name }', 'Welcome {name}');
    expect(await read('messages/en.json')).toBe(synced);

    // Stable: the watcher seeing this write must not start a loop
    await handleContentDeclarationFilesChange(
      [join(baseDir, 'messages/en.json')],
      configuration
    );
    expect(await read('messages/en.json')).toBe(synced);
    expect(
      (await readBuiltLocales(configuration, 'hero')).en?.title
    ).toMatchObject({ insertion: 'Welcome {{name}}' });
  });

  it('never writes to a read-only message file', async () => {
    await write('messages/en.json', MESSAGES);
    await write('src/hero.content.json', {
      key: 'hero',
      priority: 10,
      content: { title: translation({ en: 'Other' }) },
    });
    const configuration = getConfiguration({
      content: [{ format: 'next-intl', readOnly: true }, {}],
    });

    await build(configuration);

    expect(await read('messages/en.json')).toBe(MESSAGES);
    expect((await readBuiltLocales(configuration, 'hero')).en?.title).toBe(
      'Other'
    );
  });
});

describe('preparation after a production build', () => {
  it('writes the declarations a production build leaves out', async () => {
    await write('src/hero.content.json', {
      key: 'hero',
      content: { title: translation({ en: 'Hello' }) },
    });
    const configuration = getConfiguration({
      editor: { enabled: false },
      liveContent: { enabled: false },
      compiler: { enabled: false },
    });
    const listDeclarations = () =>
      readdir(configuration.system.unmergedDictionariesDir);

    await prepareIntlayer(configuration, { env: 'prod' });
    expect(await listDeclarations()).toEqual([]);

    await prepareIntlayer(configuration);
    expect(await listDeclarations()).toEqual(['hero.json']);
  });
});
