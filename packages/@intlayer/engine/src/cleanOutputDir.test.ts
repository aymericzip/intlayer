import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMPILER_CACHE_DIR } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';

vi.mock('@intlayer/config/logger', async () => {
  const actual = await vi.importActual('@intlayer/config/logger');
  return { ...actual, getAppLogger: () => vi.fn() };
});

import { cleanOutputDir } from './cleanOutputDir';

const outputDirectory = join(process.cwd(), 'tmp_test_clean_output_dir');
const cacheDirectory = join(outputDirectory, 'cache');
const dictionariesDirectory = join(outputDirectory, 'dictionary');
const typesDirectory = join(outputDirectory, 'types');

const configuration = {
  system: {
    dictionariesDir: dictionariesDirectory,
    unmergedDictionariesDir: join(outputDirectory, 'unmerged_dictionary'),
    dynamicDictionariesDir: join(outputDirectory, 'dynamic_dictionary'),
    remoteDictionariesDir: join(outputDirectory, 'remote_dictionary'),
    fetchDictionariesDir: join(outputDirectory, 'fetch_dictionary'),
    mainDir: join(outputDirectory, 'main'),
    typesDir: typesDirectory,
    configDir: join(outputDirectory, 'config'),
    cacheDir: cacheDirectory,
  },
} as IntlayerConfig;

describe('cleanOutputDir', () => {
  beforeEach(() => {
    mkdirSync(join(cacheDirectory, COMPILER_CACHE_DIR), { recursive: true });
    mkdirSync(dictionariesDirectory, { recursive: true });
    writeFileSync(join(cacheDirectory, COMPILER_CACHE_DIR, 'entry.json'), '{}');
    writeFileSync(join(cacheDirectory, 'intlayer-bundle.cjs'), '');
    writeFileSync(join(dictionariesDirectory, 'home.json'), '{}');
  });

  afterEach(() => {
    rmSync(outputDirectory, { recursive: true, force: true });
  });

  it('removes the generated output and cache', async () => {
    await cleanOutputDir(configuration);

    expect(existsSync(dictionariesDirectory)).toBe(false);
    expect(existsSync(join(cacheDirectory, 'intlayer-bundle.cjs'))).toBe(false);
  });

  it('keeps the compiler cache', async () => {
    await cleanOutputDir(configuration);

    expect(
      existsSync(join(cacheDirectory, COMPILER_CACHE_DIR, 'entry.json'))
    ).toBe(true);
  });

  it('keeps the types, which a type checker may be reading', async () => {
    mkdirSync(typesDirectory, { recursive: true });
    writeFileSync(join(typesDirectory, 'home.ts'), '');

    await cleanOutputDir(configuration);

    expect(existsSync(join(typesDirectory, 'home.ts'))).toBe(true);
  });
});
