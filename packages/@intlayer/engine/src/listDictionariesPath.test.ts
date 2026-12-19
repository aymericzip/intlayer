import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { listDictionaries } from './listDictionariesPath';

/** Minimal configuration: only the fields `listDictionaries` reads. */
const createConfiguration = (contentDir: string[]): IntlayerConfig =>
  ({
    content: {
      fileExtensions: ['.content.ts'],
      contentDir,
      excludedPath: ['**/node_modules/**'],
    },
  }) as unknown as IntlayerConfig;

describe('listDictionaries', () => {
  let testDir: string;

  beforeEach(async () => {
    testDir = await mkdtemp(join(tmpdir(), 'list-dictionaries-'));
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  it.each(['My Project (2)', 'project [draft]', 'app {old}'])(
    'finds content files under a directory named "%s"',
    async (name) => {
      const contentDir = join(testDir, name, 'src');
      const contentFilePath = join(contentDir, 'hero.content.ts');

      await mkdir(contentDir, { recursive: true });
      await writeFile(contentFilePath, 'export default {};');

      const files = await listDictionaries(createConfiguration([contentDir]));

      expect(files.map((file) => file.split(/[\\/]/).pop())).toEqual([
        'hero.content.ts',
      ]);
    }
  );

  it('accepts a content directory with a trailing separator', async () => {
    const contentDir = join(testDir, 'src');

    await mkdir(contentDir, { recursive: true });
    await writeFile(join(contentDir, 'hero.content.ts'), 'export default {};');

    const files = await listDictionaries(
      createConfiguration([`${contentDir}/`])
    );

    expect(files).toHaveLength(1);
  });
});
