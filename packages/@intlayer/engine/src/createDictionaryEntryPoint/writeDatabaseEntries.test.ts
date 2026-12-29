import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  generateDatabaseFunctionsEntryContent,
  getDatabaseFunctionsSpecifier,
  generateDatabaseTablesEntryContent,
  writeDatabaseEntries,
} from './writeDatabaseEntries';

let baseDir: string;

const getConfiguration = () =>
  ({
    system: { baseDir, mainDir: join(baseDir, '.intlayer', 'main') },
  }) as IntlayerConfig;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-db-functions-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('writeDatabaseEntries', () => {
  it('imports a file with a POSIX specifier, always relative', () => {
    const filePath = join(baseDir, 'src/db/functions.ts');

    expect(
      getDatabaseFunctionsSpecifier(
        filePath,
        join(baseDir, '.intlayer', 'main')
      )
    ).toBe('../../src/db/functions.ts');
    expect(getDatabaseFunctionsSpecifier(filePath, baseDir)).toBe(
      './src/db/functions.ts'
    );
  });

  it('loads the file of a function on call only, in both formats', () => {
    const databaseFunctions = [
      { key: 'blog', name: 'getComments', filePath: '/app/src/blog.db.ts' },
      { key: 'blog', name: 'getPost', filePath: '/app/src/post.db.ts' },
      { key: 'comment', name: 'add', filePath: '/app/src/blog.db.ts' },
    ];
    const mainDir = '/app/.intlayer/main';

    expect(
      generateDatabaseFunctionsEntryContent(databaseFunctions, mainDir, 'esm')
    ).toBe(
      [
        'export const getDatabaseFunctions = () => ({',
        '  blog: {',
        '    getComments: async () => (await import("../../src/blog.db.ts")).getComments,',
        '    getPost: async () => (await import("../../src/post.db.ts")).getPost,',
        '  },',
        '  comment: {',
        '    add: async () => (await import("../../src/blog.db.ts")).add,',
        '  },',
        '});',
        '',
      ].join('\n')
    );
    expect(
      generateDatabaseFunctionsEntryContent(databaseFunctions, mainDir, 'cjs')
    ).toContain(
      'getPost: async () => (require("../../src/post.db.ts")).getPost,'
    );
  });

  it('exports names only, and imports nothing without any', () => {
    const databaseExports = [
      { key: 'blog', isTable: false },
      { key: 'comment', isTable: true },
    ];

    expect(generateDatabaseTablesEntryContent(databaseExports, 'esm')).toBe(
      [
        "import { createDatabaseExport } from '@intlayer/db/table';",
        '',
        "export const blog = /* @__PURE__ */ createDatabaseExport('blog', false);",
        "export const comment = /* @__PURE__ */ createDatabaseExport('comment', true);",
        '',
      ].join('\n')
    );
    expect(
      generateDatabaseTablesEntryContent(databaseExports, 'cjs')
    ).toContain(
      "exports.comment = /* @__PURE__ */ createDatabaseExport('comment', true);"
    );
    expect(generateDatabaseTablesEntryContent([], 'esm')).toBe('export {};\n');
  });

  it('writes the asked formats, empty without database', async () => {
    const mainDir = join(baseDir, '.intlayer', 'main');
    const readEntry = (fileName: string) =>
      readFile(join(mainDir, fileName), 'utf8');

    await writeDatabaseEntries(
      getConfiguration(),
      ['esm', 'cjs'],
      [{ key: 'blog', name: 'add', filePath: join(baseDir, 'blog.db.ts') }]
    );
    expect(await readEntry('database_functions.mjs')).toContain('blog');
    expect(await readEntry('database_tables.cjs')).toContain('exports.blog');

    await writeDatabaseEntries(getConfiguration(), ['esm']);
    // Still aliased: the subpaths must not fall to the bare alias
    expect(await readEntry('database_functions.mjs')).toBe(
      generateDatabaseFunctionsEntryContent([], mainDir, 'esm')
    );
    expect(await readEntry('database_tables.mjs')).toBe('export {};\n');
    expect(existsSync(join(mainDir, 'database_functions.cjs'))).toBe(false);
  });
});
