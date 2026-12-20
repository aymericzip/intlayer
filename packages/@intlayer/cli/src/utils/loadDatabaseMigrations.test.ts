import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { loadDatabaseMigrations } from './loadDatabaseMigrations';

describe('loadDatabaseMigrations', () => {
  let baseDir: string;

  /** Configuration whose migrations live in `<baseDir>/migrations`. */
  const getConfiguration = () =>
    ({
      system: { baseDir },
      database: { migrationsDir: 'migrations' },
    }) as unknown as IntlayerConfig;

  beforeEach(async () => {
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-migrations-'));
  });

  afterEach(async () => {
    await rm(baseDir, { recursive: true, force: true });
  });

  it('returns nothing when the directory does not exist', async () => {
    expect(await loadDatabaseMigrations(getConfiguration())).toEqual({
      migrations: [],
      functions: new Map(),
      skipped: [],
    });
  });

  it('loads migrations in file order, functions as declarations', async () => {
    const directory = join(baseDir, 'migrations');

    await mkdir(directory);
    await writeFile(
      join(directory, '20261208_b_rename.mjs'),
      `export default { table: 'item', steps: [{ type: 'rename', from: 'name', to: 'title' }] };`
    );
    await writeFile(
      join(directory, '20261201_a_wrap.mjs'),
      `export default { table: 'item', description: 'wrap', steps: [{ type: 'wrap', field: 'title', into: 'text' }] };`
    );
    await writeFile(
      join(directory, '20261210_c_function.mjs'),
      `export default { table: 'item', up: (record) => record };`
    );

    const { migrations, functions, skipped } =
      await loadDatabaseMigrations(getConfiguration());

    expect(migrations.map((migration) => migration.id)).toEqual([
      '20261201_a_wrap',
      '20261208_b_rename',
      '20261210_c_function',
    ]);
    expect(migrations[0]?.description).toBe('wrap');
    expect(migrations[0]?.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(migrations[2]).toMatchObject({ kind: 'function', steps: [] });
    expect(await functions.get('20261210_c_function')?.({ a: 1 })).toEqual({
      a: 1,
    });
    expect(skipped).toEqual([]);
  });
});
