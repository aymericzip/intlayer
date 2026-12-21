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
import { getTranslationFiles } from '@intlayer/engine/contentRules';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import type { Dictionary } from '@intlayer/types/dictionary';
import { writeFill } from './writeFill';

let baseDir: string;

const createConfiguration = (content: ContentRule[]): IntlayerConfig =>
  ({
    system: {
      baseDir,
      tempDir: join(baseDir, '.intlayer/tmp'),
      cacheDir: join(baseDir, '.intlayer/cache'),
      unmergedDictionariesDir: join(baseDir, '.intlayer/unmerged'),
    },
    internationalization: {
      locales: ['en', 'fr', 'de'],
      defaultLocale: 'en',
    },
    content: { rules: content, exclude: [], codeDirectories: [] },
    build: { formatCommand: 'true' },
    dictionary: {},
    log: { mode: 'disabled' },
  }) as unknown as IntlayerConfig;

const write = (filePath: string, content: unknown) => {
  mkdirSync(dirname(join(baseDir, filePath)), { recursive: true });
  writeFileSync(join(baseDir, filePath), `${JSON.stringify(content)}\n`);
};
const readJSON = (filePath: string) =>
  JSON.parse(readFileSync(join(baseDir, filePath), 'utf8'));

/** Dictionary as translated by the AI: German was left out. */
const TRANSLATED_CONTENT = {
  title: {
    nodeType: 'translation',
    translation: { en: 'Hi', fr: 'Salut' },
  },
} as unknown as Dictionary['content'];

const fill = async (rules: ContentRule[], dictionary: Partial<Dictionary>) => {
  const configuration = createConfiguration(rules);
  const source = { key: 'hero', ...dictionary } as Dictionary;
  const files = await getTranslationFiles(source, ['fr', 'de'], configuration);

  return await writeFill(
    { ...source, locale: undefined, content: TRANSLATED_CONTENT },
    files,
    ['en', 'fr', 'de'],
    configuration
  );
};

beforeEach(() => {
  baseDir = mkdtempSync(join(tmpdir(), 'write-fill-'));
});

afterEach(() => {
  rmSync(baseDir, { recursive: true, force: true });
});

describe('writeFill', () => {
  it('fills the message file of each translated locale', async () => {
    write('messages/en.json', { hero: { title: 'Hi' } });

    expect(
      await fill([{ format: 'next-intl' }], { filePath: 'messages/en.json' })
    ).toBe(true);

    expect(readJSON('messages/fr.json')).toEqual({ hero: { title: 'Salut' } });
    expect(() => readJSON('messages/de.json')).toThrow('ENOENT');
    expect(readJSON('messages/en.json')).toEqual({ hero: { title: 'Hi' } });
  });

  it('writes a declaration per locale, with its metadata', async () => {
    await fill([{ fill: './{{fileName}}.{{locale}}.content.json' }], {
      filePath: 'src/hero.content.json',
    });

    expect(readJSON('src/hero.fr.content.json')).toMatchObject({
      key: 'hero',
      locale: 'fr',
      filled: true,
      content: { title: 'Salut' },
    });
  });

  it('fills the source itself when it holds every locale', async () => {
    write('src/hero.content.json', { key: 'hero', content: { title: 'Hi' } });

    await fill([], { filePath: 'src/hero.content.json' });

    expect(readJSON('src/hero.content.json')).toMatchObject({
      key: 'hero',
      content: TRANSLATED_CONTENT,
    });
  });

  it('writes the translations of a read-only source to its fill', async () => {
    write('vendor/en.json', { hero: { title: 'Hi' } });

    await fill(
      [
        {
          content: '/vendor/{{locale}}.json',
          format: 'icu',
          readOnly: true,
          fill: '/locales/{{locale}}.json',
        },
      ],
      { filePath: 'vendor/en.json' }
    );

    expect(readJSON('locales/fr.json')).toEqual({ hero: { title: 'Salut' } });
    expect(() => readJSON('vendor/fr.json')).toThrow('ENOENT');
  });
});
