import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { existsSync, realpathSync } from 'node:fs';
import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { buildConfigurationFields } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { createDictionaryEntryPoint } from './createDictionaryEntryPoint/createDictionaryEntryPoint';
import { handleContentDeclarationFilesChange } from './handleContentDeclarationFileChange';
import { prepareIntlayer } from './prepareIntlayer';

/** The `intlayer` package of the workspace, that content files import. */
const INTLAYER_PACKAGE_DIRECTORY = resolve(
  dirname(createRequire(import.meta.url).resolve('intlayer')),
  '../..'
);

describe('handleContentDeclarationFilesChange', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  /** Writes a `.content.ts` file and returns its absolute path. */
  const writeDeclaration = async (
    name: string,
    key: string,
    content: Record<string, string>,
    options: Partial<Dictionary> = {}
  ): Promise<string> => {
    const filePath = join(baseDir, 'src', `${name}.content.ts`);

    await writeFile(
      filePath,
      `export default ${JSON.stringify({ key, ...options, content })};\n`
    );

    return filePath;
  };

  const readJson = async (directory: string, key: string) =>
    JSON.parse(await readFile(join(directory, `${key}.json`), 'utf8'));

  /** Content of each declaration of a key, by file. */
  const readDeclarations = async (key: string) =>
    (
      (await readJson(
        configuration.system.unmergedDictionariesDir,
        key
      )) as Dictionary[]
    ).map(({ filePath, content }) => [filePath, content]);

  /** Keys an entry point imports. */
  const readEntryKeys = async (
    entryName: 'dictionaries' | 'dynamic_dictionaries' | 'fetch_dictionaries'
  ) => {
    const entry = await readFile(
      join(configuration.system.mainDir, `${entryName}.mjs`),
      'utf8'
    );

    return [...entry.matchAll(/^ {2}"([^"]+)": _/gm)].map(([, key]) => key);
  };

  const change = (...filePaths: string[]) =>
    handleContentDeclarationFilesChange(filePaths, configuration);

  beforeEach(async () => {
    baseDir = realpathSync(
      await mkdtemp(join(tmpdir(), 'intlayer-content-change-'))
    );
    await mkdir(join(baseDir, 'src'));
    await mkdir(join(baseDir, 'node_modules'));
    await symlink(
      INTLAYER_PACKAGE_DIRECTORY,
      join(baseDir, 'node_modules/intlayer')
    );
    await writeFile(join(baseDir, 'package.json'), '{ "name": "app" }');

    configuration = buildConfigurationFields(
      {
        internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
        log: { mode: 'disabled' },
        editor: { enabled: false },
      },
      baseDir
    );
  });

  afterEach(async () => {
    vi.useRealTimers();
    await rm(baseDir, { recursive: true, force: true });
  });

  it('replaces each declaration once when files of a key change together', async () => {
    const first = await writeDeclaration('first', 'page', { title: 'old' });
    const second = await writeDeclaration('second', 'page', { text: 'old' });
    await prepareIntlayer(configuration, { forceRun: true });

    await writeDeclaration('first', 'page', { title: 'new' });
    await writeDeclaration('second', 'page', { text: 'new' });
    await change(first, second);

    expect(await readDeclarations('page')).toEqual([
      ['src/first.content.ts', { title: 'new' }],
      ['src/second.content.ts', { text: 'new' }],
    ]);
  });

  it('moves the declaration of a renamed file', async () => {
    const oldPath = await writeDeclaration('old', 'page', { title: 'Hello' });
    const newPath = join(baseDir, 'src/new.content.ts');
    await prepareIntlayer(configuration, { forceRun: true });

    await rename(oldPath, newPath);
    await change(oldPath, newPath);

    expect(await readDeclarations('page')).toEqual([
      ['src/new.content.ts', { title: 'Hello' }],
    ]);
    expect(await readEntryKeys('dictionaries')).toEqual(['page']);
  });

  it('drops what a removed file declared, and keeps the other files', async () => {
    await writeDeclaration('first', 'page', { title: 'Hello' });
    const second = await writeDeclaration('second', 'page', { text: 'Bye' });
    const alone = await writeDeclaration('alone', 'alone', { text: 'Alone' });
    await prepareIntlayer(configuration, { forceRun: true });

    await rm(second);
    await rm(alone);
    await change(second, alone);

    expect(await readDeclarations('page')).toEqual([
      ['src/first.content.ts', { title: 'Hello' }],
    ]);
    expect(
      (await readJson(configuration.system.dictionariesDir, 'page')).localIds
    ).toEqual(['page::local::src/first.content.ts']);
    expect(await readEntryKeys('dictionaries')).toEqual(['page']);
    // The module augmentation regenerated next must not reference it
    expect(existsSync(join(configuration.system.typesDir, 'alone.ts'))).toBe(
      false
    );
  });

  it('keeps the last build of a file with a syntax error', async () => {
    const page = await writeDeclaration('page', 'page', { title: 'Hello' });
    await prepareIntlayer(configuration, { forceRun: true });

    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    await writeFile(page, 'export default { key: ');
    await change(page);
    consoleError.mockRestore();

    expect(await readEntryKeys('dictionaries')).toEqual(['page']);
    expect(await readDeclarations('page')).toEqual([
      ['src/page.content.ts', { title: 'Hello' }],
    ]);
  });

  describe('files of a removed dictionary', () => {
    /** Runs the deferred removal, and waits for its file operations. */
    const runDeferredRemoval = async (removedPath: string) => {
      await vi.runAllTimersAsync();
      await vi.waitFor(() => expect(existsSync(removedPath)).toBe(false));
    };

    // Only the deferred removal is faked; fs and glob internals must run
    const fakeRemovalTimer = () =>
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    it('deletes every file of the key only, after the bundler reloaded', async () => {
      const home = await writeDeclaration(
        'home',
        'home',
        { title: 'Home' },
        { importMode: 'fetch' }
      );
      await writeDeclaration(
        'about',
        'home.about',
        { title: 'About' },
        { importMode: 'fetch' }
      );
      await prepareIntlayer(configuration, { forceRun: true });

      const { dictionariesDir, dynamicDictionariesDir, fetchDictionariesDir } =
        configuration.system;
      const getPaths = (key: string) => [
        join(dictionariesDir, `${key}.json`),
        join(dynamicDictionariesDir, `${key}.mjs`),
        join(dynamicDictionariesDir, 'json', key),
        join(fetchDictionariesDir, `${key}.mjs`),
      ];

      fakeRemovalTimer();
      await rm(home);
      await change(home);

      expect(getPaths('home').filter(existsSync)).toEqual(getPaths('home'));

      await runDeferredRemoval(getPaths('home')[0]!);
      await vi.waitFor(() =>
        expect(getPaths('home').filter(existsSync)).toEqual([])
      );

      expect(getPaths('home.about').filter(existsSync)).toEqual(
        getPaths('home.about')
      );

      await createDictionaryEntryPoint(configuration);

      expect(await readEntryKeys('fetch_dictionaries')).toEqual(['home.about']);
    });

    it('stay out of the entry points another change writes meanwhile', async () => {
      const page = await writeDeclaration('page', 'page', { title: 'Hello' });
      await prepareIntlayer(configuration, { forceRun: true });

      fakeRemovalTimer();
      await rm(page);
      await change(page);

      const other = await writeDeclaration('other', 'other', { title: 'New' });
      await change(other);

      expect(await readEntryKeys('dictionaries')).toEqual(['other']);
    });

    it('are kept when the file is restored before they are deleted', async () => {
      const page = await writeDeclaration('page', 'page', { title: 'Hello' });
      await prepareIntlayer(configuration, { forceRun: true });

      fakeRemovalTimer();
      await rm(page);
      await change(page);
      await writeDeclaration('page', 'page', { title: 'Hello' });
      await change(page);

      expect(vi.getTimerCount()).toBe(0);
      expect(await readEntryKeys('dictionaries')).toEqual(['page']);
      expect(await readDeclarations('page')).toEqual([
        ['src/page.content.ts', { title: 'Hello' }],
      ]);
    });
  });
});
