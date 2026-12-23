import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildConfigurationFields } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import { expandChangedDirectories } from './expandChangedDirectories';

describe('expandChangedDirectories', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  beforeEach(async () => {
    baseDir = realpathSync(
      mkdtempSync(join(tmpdir(), 'intlayer-directories-'))
    );
    configuration = buildConfigurationFields(
      { log: { mode: 'disabled' } },
      baseDir
    );

    const { unmergedDictionariesDir } = configuration.system;
    mkdirSync(join(baseDir, 'src/new'), { recursive: true });
    mkdirSync(unmergedDictionariesDir, { recursive: true });
    await writeFile(join(baseDir, 'src/new/page.content.ts'), '');
    await writeFile(join(baseDir, 'src/other.content.ts'), '');
    await writeFile(
      join(unmergedDictionariesDir, 'page.json'),
      JSON.stringify([
        { key: 'page', filePath: 'src/old/page.content.ts', content: {} },
        { key: 'page', filePath: 'src/older.content.ts', content: {} },
        { key: 'page', content: {} },
      ])
    );
  });

  afterEach(() => {
    rmSync(baseDir, { recursive: true, force: true });
  });

  it('lists the files of a moved directory, at both places', async () => {
    const oldDirectory = join(baseDir, 'src/old');
    const newDirectory = join(baseDir, 'src/new');
    const otherFile = join(baseDir, 'src/other.content.ts');

    expect(
      await expandChangedDirectories(
        [oldDirectory, newDirectory, otherFile],
        new Set([oldDirectory, newDirectory]),
        configuration
      )
    ).toEqual([
      otherFile,
      join(oldDirectory, 'page.content.ts'),
      join(newDirectory, 'page.content.ts'),
    ]);
  });

  it('leaves a batch without directory as it is', async () => {
    const changedPaths = [join(baseDir, 'src/other.content.ts')];

    expect(
      await expandChangedDirectories(changedPaths, new Set(), configuration)
    ).toBe(changedPaths);
  });
});
