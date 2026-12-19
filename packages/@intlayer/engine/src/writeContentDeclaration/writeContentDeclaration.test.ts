import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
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
      compiler: { noMetadata: false },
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
