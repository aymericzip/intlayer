import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { migrateConfigFile, migrateConfigFiles } from './migrateConfig';

const loggerMock = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/config/logger', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/config/logger')>()),
  logger: loggerMock,
}));

/** A v9 configuration in JSON, comments allowed as Intlayer reads it. */
const V9_JSON = `{
  // Locales of the project
  "internationalization": { "locales": ["en", "fr"] },
  "content": { "contentDir": ["./src"] },
  "editor": { "clientId": "abc" }
}
`;

describe('configuration file migration', () => {
  let baseDir: string;

  const write = async (filePath: string, content: string) => {
    await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
    await writeFile(join(baseDir, filePath), content);
  };
  const read = (filePath: string) => readFile(join(baseDir, filePath), 'utf8');
  const getLogs = () => loggerMock.mock.calls.map(([log]) => log).join('\n');

  beforeEach(async () => {
    loggerMock.mockReset();
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-migrate-'));
    await write('package.json', '{ "name": "root" }');
  });

  afterEach(() => rm(baseDir, { recursive: true, force: true }));

  it.each([
    'intlayer.config.json',
    'intlayer.config.jsonc',
    'intlayer.config.json5',
    '.intlayerrc',
  ])('migrates %s in place', async (fileName) => {
    await write(fileName, V9_JSON);

    const result = await migrateConfigFile(baseDir);

    expect(result).toMatchObject({ isWritten: true, skippedKeys: [] });
    const content = await read(fileName);
    expect(content).toContain('// Locales of the project');
    expect(JSON.parse(content.replace(/^\s*\/\/.*$/gm, ''))).toEqual({
      internationalization: { locales: ['en', 'fr'] },
      auth: { clientId: 'abc' },
      content: [{ content: '/src/**/*.content.*' }],
    });
  });

  it('leaves a configuration without `content` as it is', async () => {
    const content = '{ "internationalization": { "locales": ["en"] } }\n';
    await write('intlayer.config.json', content);

    expect(await migrateConfigFile(baseDir)).toMatchObject({
      isWritten: false,
      movedKeys: [],
      skippedKeys: [],
    });
    expect(await read('intlayer.config.json')).toBe(content);
  });

  it('points to `intlayer init` without a configuration file', async () => {
    expect(await migrateConfigFiles(baseDir)).toEqual([]);
    expect(getLogs()).toContain('npx intlayer init');
  });

  it('migrates every workspace of a monorepo', async () => {
    await write('apps/web/package.json', '{ "name": "web" }');
    await write('apps/web/intlayer.config.json', V9_JSON);
    await write('apps/admin/package.json', '{ "name": "admin" }');
    await write(
      'apps/admin/intlayer.config.ts',
      'export default { editor: { clientId: process.env.ID } };\n'
    );
    await write('packages/ui/package.json', '{ "name": "ui" }');
    await write('node_modules/lib/package.json', '{ "name": "lib" }');
    await write('node_modules/lib/intlayer.config.json', V9_JSON);

    const results = await migrateConfigFiles(baseDir);

    expect(results.map(({ isWritten }) => isWritten)).toEqual([true, true]);
    expect(await read('apps/web/intlayer.config.json')).toContain('"auth"');
    expect(await read('apps/admin/intlayer.config.ts')).toMatch(
      /auth: \{\s*clientId: process\.env\.ID/
    );
    expect(await read('node_modules/lib/intlayer.config.json')).toBe(V9_JSON);
  });

  it('writes nothing in dry run', async () => {
    await write('intlayer.config.json', V9_JSON);

    const [result] = await migrateConfigFiles(baseDir, { dryRun: true });

    expect(result?.movedKeys).not.toEqual([]);
    expect(await read('intlayer.config.json')).toBe(V9_JSON);
  });

  it('reports a file it cannot read and migrates the others', async () => {
    await write('intlayer.config.ts', 'export default {{{');
    await write('apps/web/package.json', '{ "name": "web" }');
    await write('apps/web/intlayer.config.json', V9_JSON);

    const results = await migrateConfigFiles(baseDir);

    expect(results).toHaveLength(1);
    expect(getLogs()).toContain('Could not migrate');
    expect(await read('intlayer.config.ts')).toBe('export default {{{');
  });
});
