import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { DatabaseConfig, IntlayerConfig } from '@intlayer/types/config';
import {
  getDatabaseFunctionSources,
  isDatabaseFunctionFile,
  listDatabaseFunctionFiles,
} from './databaseFunctionFiles';

let baseDir: string;

const getConfiguration = (database?: DatabaseConfig) =>
  ({
    internationalization: {
      locales: ['en'],
      requiredLocales: [],
      strictMode: 'inclusive',
      defaultLocale: 'en',
    },
    editor: { enabled: false },
    routing: { mode: 'prefix-no-default' },
    system: {
      baseDir,
      mainDir: join(baseDir, '.intlayer/main'),
      moduleAugmentationDir: join(baseDir, '.intlayer/types'),
      typesDir: join(baseDir, '.intlayer/types'),
      outputFormat: ['esm'],
    },
    database,
  }) as unknown as IntlayerConfig;

const writeSource = async (relativePath: string, code = '') => {
  const filePath = join(baseDir, relativePath);

  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, code);
};

const listFiles = async (database?: DatabaseConfig) =>
  (await listDatabaseFunctionFiles(getConfiguration(database))).map(
    (filePath) => filePath.slice(normalizePath(baseDir).length + 1)
  );

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-db-files-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('listDatabaseFunctionFiles', () => {
  beforeEach(async () => {
    await Promise.all(
      [
        'src/comments/comments.db.ts',
        'src/posts/posts.db.js',
        'src/posts/posts.db.test.ts',
        'src/posts/posts.test.db.ts',
        'src/db.ts',
        'src/db/functions.ts',
        'node_modules/library/library.db.ts',
        '.intlayer/main/generated.db.ts',
        'dist/comments.db.js',
      ].map((filePath) => writeSource(filePath))
    );
  });

  it('finds the .db files next to the components', async () => {
    expect(await listFiles({})).toEqual([
      'src/comments/comments.db.ts',
      'src/posts/posts.db.js',
    ]);
  });

  it.each(['ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs'])(
    'finds a .db.%s file',
    async (extension) => {
      const filePath = `src/extensions/file.db.${extension}`;
      await writeSource(filePath);

      expect(await listFiles({})).toContain(filePath);
    }
  );

  it('searches nothing without a database section, or with an empty list', async () => {
    expect(await listFiles()).toEqual([]);
    expect(await listFiles({ functions: [] })).toEqual([]);
  });

  it('follows the paths and globs of database.functions', async () => {
    expect(await listFiles({ functions: './src/db/functions.ts' })).toEqual([
      'src/db/functions.ts',
    ]);
    expect(
      await listFiles({
        functions: ['./src/db/functions.ts', 'src/comments/**/*.db.{ts,js}'],
      })
    ).toEqual(['src/comments/comments.db.ts', 'src/db/functions.ts']);
  });

  it('keeps a named file that is missing, for the bundler to report', async () => {
    expect(await listFiles({ functions: './src/missing.ts' })).toEqual([
      'src/missing.ts',
    ]);
  });
});

describe('isDatabaseFunctionFile', () => {
  it('matches the files the search finds, existing or removed', () => {
    const configuration = getConfiguration({});
    const sources = getDatabaseFunctionSources(configuration);
    const isMatched = (filePath: string) =>
      isDatabaseFunctionFile(join(baseDir, filePath), sources, configuration);

    expect(isMatched('src/comments.db.ts')).toBe(true);
    expect(isMatched('src/comments.db.d.ts')).toBe(false);
    expect(isMatched('src/db.ts')).toBe(false);
    expect(isMatched('dist/comments.db.js')).toBe(false);
    expect(isMatched('../other/comments.db.ts')).toBe(false);
  });
});
