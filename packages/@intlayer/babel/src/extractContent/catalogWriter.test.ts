import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import { writeExtractedContent } from './contentWriter';
import { extractContent } from './extractContent';

let baseDir: string;

const createConfiguration = (rule: ContentRule): IntlayerConfig =>
  ({
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    content: [{ code: 'src/**', ...rule }],
    compiler: {},
    build: { excludedPath: [] },
    dictionary: {},
    editor: { enabled: false },
    log: { mode: 'disabled' },
    system: {
      baseDir,
      cacheDir: join(baseDir, '.intlayer/cache'),
      tempDir: join(baseDir, '.intlayer/tmp'),
      dictionariesDir: join(baseDir, '.intlayer/dictionary'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
    },
  }) as unknown as IntlayerConfig;

const write = (filePath: string, content: string) => {
  mkdirSync(dirname(join(baseDir, filePath)), { recursive: true });
  writeFileSync(join(baseDir, filePath), content);
};
const read = (filePath: string) =>
  readFileSync(join(baseDir, filePath), 'utf8');
const readJSON = (filePath: string) => JSON.parse(read(filePath));

const extract = (
  configuration: IntlayerConfig,
  content: Record<string, string>,
  key = 'hero',
  component = 'Hero'
) =>
  writeExtractedContent(
    content,
    key,
    join(baseDir, `src/${component}.tsx`),
    configuration,
    { unmergedDictionaries: {} }
  );

const CONTENT = { title: 'Hi {{name}}', body: 'Text' };

/** Without a format, the file holds Intlayer nodes. */
const INTLAYER_CONTENT = {
  title: { nodeType: 'insertion', insertion: 'Hi {{name}}', fields: ['name'] },
  body: 'Text',
};

beforeEach(() => {
  baseDir = mkdtempSync(join(tmpdir(), 'catalog-writer-'));
  write('src/Hero.tsx', 'export const Hero = () => <h1>Hello world</h1>;');
  write('src/Footer.tsx', 'export const Footer = () => <p>Bye world</p>;');
});

afterEach(() => {
  rmSync(baseDir, { recursive: true, force: true });
});

describe('extraction to message files', () => {
  it.each<[string, ContentRule, string, unknown]>([
    [
      'next-intl',
      { format: 'next-intl' },
      'messages/en.json',
      { hero: { title: 'Hi {name}', body: 'Text' } },
    ],
    [
      'i18next',
      { format: 'i18next' },
      'src/locales/en/hero.json',
      { title: 'Hi {{name}}', body: 'Text' },
    ],
    [
      'vue-i18n',
      { format: 'vue-i18n' },
      'locales/en/hero.json',
      { title: 'Hi {name}', body: 'Text' },
    ],
    [
      'react-intl',
      { format: 'react-intl' },
      'src/i18n/en.json',
      { 'hero.title': 'Hi {name}', 'hero.body': 'Text' },
    ],
    [
      'a shared JSON without format',
      { content: '/locales/{{locale}}/common.json' },
      'locales/en/common.json',
      { hero: INTLAYER_CONTENT },
    ],
    [
      'a fixed key',
      { content: '/locales/{{locale}}.json', key: 'hero' },
      'locales/en.json',
      INTLAYER_CONTENT,
    ],
  ])('writes the messages of %s', async (_name, rule, filePath, expected) => {
    const { dictionaryToBuild } = await extract(
      createConfiguration(rule),
      CONTENT
    );

    expect(readJSON(filePath)).toEqual(expected);
    expect(dictionaryToBuild).toMatchObject({
      key: 'hero',
      locale: 'en',
      filePath,
      localId: `hero::local::${filePath}`,
      componentFilePath: 'src/Hero.tsx',
      content: { title: { nodeType: 'insertion' }, body: 'Text' },
    });
  });

  it('writes the ids of a Lingui catalog', async () => {
    await extract(
      createConfiguration({ format: 'lingui', splitKeys: 'key-prefix' }),
      CONTENT
    );

    expect(read('src/locales/en/messages.po')).toContain(
      'msgid "hero.title"\nmsgstr "Hi {name}"'
    );
  });

  it('keeps every component extracted at the same time', async () => {
    const configuration = createConfiguration({ format: 'next-intl' });

    await Promise.all([
      extract(configuration, { title: 'Hero' }),
      extract(configuration, { title: 'Footer' }, 'footer', 'Footer'),
    ]);

    expect(readJSON('messages/en.json')).toEqual({
      hero: { title: 'Hero' },
      footer: { title: 'Footer' },
    });
  });

  it('removes the messages it extracted, not those of the project', async () => {
    write('messages/en.json', '{ "hero": { "handWritten": "Kept" } }');
    const configuration = createConfiguration({ format: 'next-intl' });

    await extract(configuration, { hello: 'Hello' });
    await extract(configuration, { helloWorld: 'Hello world' });

    expect(readJSON('messages/en.json')).toEqual({
      hero: { handWritten: 'Kept', helloWorld: 'Hello world' },
    });
  });

  it('does nothing when the messages are up to date', async () => {
    const configuration = createConfiguration({ format: 'next-intl' });

    await extract(configuration, CONTENT);
    write('.intlayer/dictionary/hero.json', '{}');

    expect(
      (await extract(configuration, CONTENT)).dictionaryToBuild
    ).toBeNull();
  });

  it('does not rewrite a component whose content cannot be written', async () => {
    const source = read('src/Hero.tsx');

    await expect(
      extractContent(join(baseDir, 'src/Hero.tsx'), 'react-intlayer', {
        configuration: createConfiguration({ format: 'lingui' }),
        unmergedDictionaries: {},
      })
    ).rejects.toThrow("splitKeys: 'key-prefix'");

    expect(read('src/Hero.tsx')).toBe(source);
  });
});
