import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { writeContentDeclaration } from './writeContentDeclaration';

describe('writeContentDeclaration (JSON)', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  const buildDictionary = (title: string): Dictionary =>
    ({
      key: 'app',
      content: { title },
      filePath: 'app.content.json',
    }) as unknown as Dictionary;

  const write = (dictionary: Dictionary) =>
    writeContentDeclaration(dictionary, configuration, {
      skipFormat: true,
      unmergedDictionaries: {},
    });

  beforeEach(async () => {
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-write-declaration-'));
    configuration = {
      system: { baseDir, unmergedDictionariesDir: join(baseDir, 'unmerged') },
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      content: { rules: [] },
    } as unknown as IntlayerConfig;
  });

  afterEach(async () => {
    await rm(baseDir, { recursive: true, force: true });
  });

  it('ends a new file with a newline', async () => {
    await write(buildDictionary('Hello'));

    const written = await readFile(join(baseDir, 'app.content.json'), 'utf-8');

    expect(written.endsWith('}\n')).toBe(true);
  });

  it('keeps the existing end-of-file newline when updating', async () => {
    const filePath = join(baseDir, 'app.content.json');
    await writeFile(
      filePath,
      `${JSON.stringify(buildDictionary('Hello'), null, 2)}\n`
    );

    await write(buildDictionary('Hello world'));

    const written = await readFile(filePath, 'utf-8');

    expect(written).toContain('Hello world');
    expect(written.endsWith('}\n')).toBe(true);
  });

  it('refuses to write a remote dictionary', async () => {
    await expect(
      write({ ...buildDictionary('Hello'), location: 'remote' })
    ).rejects.toThrow('is remote');
  });

  it('never writes the CMS database fields, even for hybrid', async () => {
    await write({
      ...buildDictionary('Hello'),
      id: 'dictionary-id',
      location: 'hybrid',
      creatorId: 'creator-id',
      environmentId: null,
      createdAt: '2026-02-21T16:34:26.757Z',
      updatedAt: '2026-02-21T16:34:26.757Z',
      __v: 0,
      version: 'v1',
      versionList: ['v1'],
    } as unknown as Dictionary);

    const written = JSON.parse(
      await readFile(join(baseDir, 'app.content.json'), 'utf-8')
    );

    expect(Object.keys(written).sort()).toEqual(
      ['$schema', 'content', 'id', 'key', 'location'].sort()
    );
  });

  it('leaves an unchanged declaration untouched', async () => {
    await write(buildDictionary('Hello'));

    const filePath = join(baseDir, 'app.content.json');
    const before = await stat(filePath);
    const contentBefore = await readFile(filePath, 'utf-8');

    await new Promise((resolveDelay) => setTimeout(resolveDelay, 20));
    await write(buildDictionary('Hello'));

    const after = await stat(filePath);

    expect(await readFile(filePath, 'utf-8')).toBe(contentBefore);
    expect(after.mtimeMs).toBe(before.mtimeMs);
  });
});

describe('writeContentDeclaration (Markdown, YAML)', () => {
  it('only formats the file when it is asked to', async () => {
    const baseDir = await mkdtemp(join(tmpdir(), 'intlayer-write-format-'));
    const configuration = {
      system: { baseDir, unmergedDictionariesDir: join(baseDir, 'unmerged') },
      internationalization: { locales: ['en'], defaultLocale: 'en' },
      content: { rules: [] },
      build: { formatCommand: 'cp "{{file}}" "{{file}}.formatted"' },
    } as unknown as IntlayerConfig;

    try {
      for (const filePath of ['page.content.md', 'page.content.yaml']) {
        const dictionary = {
          key: 'page',
          content: filePath.endsWith('.md') ? '# Title' : { title: 'Title' },
          filePath,
        } as unknown as Dictionary;
        const formattedPath = join(baseDir, `${filePath}.formatted`);
        const write = (skipFormat: boolean) =>
          writeContentDeclaration(dictionary, configuration, {
            skipFormat,
            unmergedDictionaries: {},
          });

        await write(true);
        expect(await readFile(join(baseDir, filePath), 'utf-8')).toContain(
          'key: page'
        );
        expect(existsSync(formattedPath)).toBe(false);

        await write(false);
        expect(existsSync(formattedPath)).toBe(true);
      }
    } finally {
      await rm(baseDir, { recursive: true, force: true });
    }
  });
});
