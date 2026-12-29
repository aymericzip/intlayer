import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { listDatabaseFunctions } from './databaseFunctions';
import { updateDatabaseFunctions } from './updateDatabaseFunctions';

let baseDir: string;

const getConfiguration = (tableNames: string[] = []) => {
  const byName = Object.fromEntries(tableNames.map((name) => [name, {}]));

  return {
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
    schemas: byName,
    database: { tables: byName },
  } as unknown as IntlayerConfig;
};

const IMPORT = "import { mutation, query } from '@intlayer/db';\n";

const writeSource = async (relativePath: string, code: string) => {
  const filePath = join(baseDir, relativePath);

  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, `${IMPORT}${code}`);
};

const listNames = async (tableNames?: string[]) =>
  (await listDatabaseFunctions(getConfiguration(tableNames))).map(
    ({ key, name }) => `${key}.${name}`
  );

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-db-functions-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('listDatabaseFunctions', () => {
  it('reads the key of each function, without running the files', async () => {
    await writeSource(
      'src/blog.db.ts',
      `import type { Id } from '@intlayer/db';
export type Comment = { body: string };
export const getComments = query({
  // Not the key: "other"
  validation: { key: z.string().regex(/["'{}()]+/), other: { key: 'no' } },
  key: 'blog',
  handler: async ({ db }: Context) => \`\${db} } key: "no"\`,
});
export const addComment = mutation({ validation: {}, key: \`comment\`, handler });
export const BLOG_LIMIT = 20;
const privateQuery = query({ key: 'blog', validation: {}, handler });
throw new Error('never run');`
    );
    await writeSource(
      'src/other.db.jsx',
      `import { query as defineQuery } from '@intlayer/db';
const local = defineQuery({ key: 'blog', validation: {}, handler: () => <b /> });
export { local as getBadge };`
    );

    expect(await listNames()).toEqual([
      'blog.getBadge',
      'blog.getComments',
      'comment.addComment',
    ]);
  });

  it.each([
    'query({ validation: { key: "a" } })',
    'query({ key: KEY })',
    'query(definition)',
  ])('rejects a key it cannot read: %s', async (definition) => {
    await writeSource('src/a.db.ts', `export const get1 = ${definition};`);

    await expect(listNames()).rejects.toThrow(/get1 needs a `key`.*a\.db\.ts/);
  });

  it('ignores the query of another library, and invalid files', async () => {
    await writeFile(
      join(baseDir, 'a.db.ts'),
      "import { query } from 'other';\nexport const get1 = query({});"
    );
    await writeSource('b.db.ts', 'export const = ;');

    expect(await listNames()).toEqual([]);
  });

  it('rejects a function defined twice with the same key', async () => {
    const code =
      "export const add = mutation({ key: 'cart', validation: {} });";
    await writeSource('src/a.db.ts', code);
    await writeSource('src/b.db.ts', code);

    await expect(listNames()).rejects.toThrow(
      '- cart.add: defined several times (src/a.db.ts, src/b.db.ts)'
    );

    // Same name, another key
    await writeSource('src/b.db.ts', code.replace('cart', 'wishlist'));
    expect(await listNames()).toEqual(['cart.add', 'wishlist.add']);
  });

  it('rejects the name of an operation on a table only', async () => {
    await writeSource(
      'src/blog.db.ts',
      "export const list = query({ key: 'blog', validation: {} });"
    );

    expect(await listNames()).toEqual(['blog.list']);
    await expect(listNames(['blog'])).rejects.toThrow('- blog.list: name');
  });

  it.each(['query', 'db', 'delete', '1st', 'a.b'])(
    'rejects the name %s, which cannot be exported',
    async (key) => {
      await expect(listNames([key])).rejects.toThrow('rename the table');

      await writeSource(
        'src/a.db.ts',
        `export const add = mutation({ key: '${key}', validation: {} });`
      );
      await expect(listNames()).rejects.toThrow('rename the key (src/a.db.ts)');
    }
  );
});

describe('updateDatabaseFunctions', () => {
  const readOutput = (fileName: string) =>
    readFile(join(baseDir, '.intlayer', fileName), 'utf8');

  it('follows an added file, and keeps the entry on an invalid name', async () => {
    const code =
      "export const add = mutation({ key: 'cart', validation: {} });";
    await writeSource('src/a.db.ts', code);
    await updateDatabaseFunctions(getConfiguration());

    const entry = await readOutput('main/database_functions.mjs');
    expect(entry).toContain('"../../src/a.db.ts"');

    await writeSource('src/b.db.ts', code);
    await expect(updateDatabaseFunctions(getConfiguration())).rejects.toThrow(
      'cart.add'
    );
    expect(await readOutput('main/database_functions.mjs')).toBe(entry);

    await writeSource('src/b.db.ts', code.replace('cart', 'order'));
    await updateDatabaseFunctions(getConfiguration());
    expect(await readOutput('main/database_functions.mjs')).toContain(
      'b.db.ts'
    );
    expect(await readOutput('main/database_tables.mjs')).toContain(
      'export const order'
    );
    expect(await readOutput('types/intlayer.d.ts')).toContain(
      'add: typeof import("../../src/b.db").add;'
    );
  });
});
