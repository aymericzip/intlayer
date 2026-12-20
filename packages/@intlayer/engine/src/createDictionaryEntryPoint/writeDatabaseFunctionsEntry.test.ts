import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  generateDatabaseFunctionsEntryContent,
  getDatabaseFunctionsSpecifier,
  writeDatabaseFunctionsEntry,
} from './writeDatabaseFunctionsEntry';

let baseDir: string;

const getConfiguration = (functions?: string) =>
  ({
    system: { baseDir, mainDir: join(baseDir, '.intlayer', 'main') },
    database: functions ? { functions } : undefined,
  }) as IntlayerConfig;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-db-functions-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('writeDatabaseFunctionsEntry', () => {
  it('resolves database.functions from the project root, as a POSIX specifier', () => {
    const configuration = getConfiguration('./src/db/functions.ts');

    expect(
      getDatabaseFunctionsSpecifier(
        configuration,
        join(baseDir, '.intlayer', 'main')
      )
    ).toBe('../../src/db/functions.ts');
    expect(getDatabaseFunctionsSpecifier(configuration, baseDir)).toBe(
      './src/db/functions.ts'
    );
    expect(getDatabaseFunctionsSpecifier(getConfiguration(), baseDir)).toBe(
      undefined
    );
  });

  it('writes one entry per output format', async () => {
    await writeDatabaseFunctionsEntry(
      getConfiguration('./src/db/functions.ts'),
      ['esm', 'cjs']
    );

    const mainDir = join(baseDir, '.intlayer', 'main');

    expect(
      await readFile(join(mainDir, 'database_functions.mjs'), 'utf8')
    ).toBe(
      generateDatabaseFunctionsEntryContent('../../src/db/functions.ts', 'esm')
    );
    expect(
      await readFile(join(mainDir, 'database_functions.cjs'), 'utf8')
    ).toContain('require("../../src/db/functions.ts")');
  });

  it('writes an entry without functions once database.functions is gone', async () => {
    const mainDir = join(baseDir, '.intlayer', 'main');

    await writeDatabaseFunctionsEntry(
      getConfiguration('./src/db/functions.ts'),
      ['esm', 'cjs']
    );
    await writeDatabaseFunctionsEntry(getConfiguration(), ['esm']);

    // Still aliased: `@intlayer/entry/db-functions` must not fall to the bare
    // alias
    expect(
      await readFile(join(mainDir, 'database_functions.mjs'), 'utf8')
    ).toBe(generateDatabaseFunctionsEntryContent(undefined, 'esm'));
    expect(existsSync(join(mainDir, 'database_functions.cjs'))).toBe(false);
  });
});
