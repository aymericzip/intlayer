import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import type { Dictionary } from '@intlayer/types/dictionary';
import { writeContentDeclaration } from '../writeContentDeclaration';
import { listCatalogFiles } from './listCatalogFiles';
import { loadCatalogDictionaries } from './loadCatalogDictionaries';

let baseDir: string;

const createConfiguration = (...rules: ContentRule[]): IntlayerConfig =>
  ({
    system: {
      baseDir,
      cacheDir: join(baseDir, '.intlayer/cache'),
      tempDir: join(baseDir, '.intlayer/tmp'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
    },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    content: { rules, exclude: ['**/node_modules/**', '**/.intlayer/**'] },
    log: { mode: 'disabled' },
  }) as unknown as IntlayerConfig;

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
  baseDir = await mkdtemp(join(tmpdir(), 'script-messages-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('TypeScript message files', () => {
  const nextIntlRule: ContentRule = {
    format: 'next-intl',
    content: ({ locale }) => `./messages/${locale}.ts`,
  };

  it('reads and writes the namespaces of next-intl', async () => {
    const source = `const en = {\n  hero: { title: 'Hi {name}' },\n  footer: { label: 'Bye' },\n} as const;\n\nexport default en;\nexport type Messages = typeof en;\n`;
    await write('messages/en.ts', source);
    await write(
      'messages/fr.ts',
      `export const fr = { hero: { title: 'Salut {name}' } };\n`
    );
    const configuration = createConfiguration(nextIntlRule);
    const dictionaries = await loadCatalogDictionaries(configuration);

    expect(
      dictionaries.map(({ key, locale, filePath }) => [key, locale, filePath])
    ).toEqual([
      ['hero', 'en', 'messages/en.ts'],
      ['footer', 'en', 'messages/en.ts'],
      ['hero', 'fr', 'messages/fr.ts'],
    ]);

    const footer = dictionaries[1]!;

    await save({ ...footer, content: { label: 'See you' } }, configuration);
    expect(await read('messages/en.ts')).toBe(
      source.replace("'Bye'", "'See you'")
    );
  });

  it('creates the file of a locale', async () => {
    await write('messages/en.ts', `export default { hero: { title: 'Hi' } };`);
    const configuration = createConfiguration(nextIntlRule);

    await save(
      {
        key: 'hero',
        locale: 'fr',
        filePath: 'messages/fr.ts',
        content: { title: 'Salut' },
      } as Dictionary,
      configuration
    );

    expect(await read('messages/fr.ts')).toBe(
      'export default {\n  hero: {\n    title: "Salut",\n  },\n};\n'
    );
  });

  it('reads the messages gathered from other files, and never breaks them', async () => {
    const source = `import hero from './en/hero';\n\nexport default { hero };\n`;
    await write('messages/en.ts', source);
    await write('messages/en/hero.ts', `export default { title: 'Hi' };`);
    const configuration = createConfiguration(nextIntlRule);
    const [hero] = await loadCatalogDictionaries(configuration);

    expect(hero).toMatchObject({ key: 'hero', content: { title: 'Hi' } });

    await save(hero!, configuration);
    await expect(
      save({ ...hero!, content: { title: 'Yo' } }, configuration)
    ).rejects.toThrow('messages/en.ts: `hero` is computed by code');
    expect(await read('messages/en.ts')).toBe(source);
  });

  it('reads one file per namespace, without their index', async () => {
    await write('locales/en/home.ts', `export default { title: '{{name}}' };`);
    await write(
      'locales/en/index.ts',
      `import home from './home';\nexport default { home };`
    );
    await write('locales/en/home.d.ts', 'export {};');

    const files = await listCatalogFiles(
      createConfiguration({
        format: 'i18next',
        content: ({ locale, key }) => `./locales/${locale}/${key}.ts`,
      })
    );

    expect(files.map(({ relativePath }) => relativePath)).toEqual([
      'locales/en/home.ts',
    ]);
  });

  it('reads an index named by the rule', async () => {
    await write('messages/en/index.ts', `export default { a: { b: 'c' } };`);

    const dictionaries = await loadCatalogDictionaries(
      createConfiguration({
        format: 'next-intl',
        content: ({ locale }) => `./messages/${locale}/index.ts`,
      })
    );

    expect(dictionaries.map(({ key }) => key)).toEqual(['a']);
  });

  it('leaves out a file it cannot read', async () => {
    await write('messages/en.ts', `export default { a: { b: () => 'c' } };`);
    await write('messages/fr.ts', `export default { a: `);
    const unreadableFiles: string[] = [];

    expect(
      await loadCatalogDictionaries(
        createConfiguration(nextIntlRule),
        undefined,
        { onUnreadable: (filePath) => unreadableFiles.push(filePath) }
      )
    ).toEqual([]);
    expect(unreadableFiles).toHaveLength(2);
  });

  it('refuses a path that could be any code', async () => {
    await expect(
      listCatalogFiles(createConfiguration({ content: '/src/**/*.ts' }))
    ).rejects.toThrow('could be any code');
    await expect(
      listCatalogFiles(
        createConfiguration({ content: '/src/messages.ts', locale: 'en' })
      )
    ).resolves.toEqual([]);
  });
});
