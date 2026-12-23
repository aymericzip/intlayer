import { afterEach, beforeEach, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getContentSourceLoaders } from './getContentSourceLoaders';

let baseDir: string;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'content-loaders-'));

  for (const directory of ['first', 'second']) {
    await mkdir(join(baseDir, directory));
    await writeFile(join(baseDir, directory, 'en.json'), '{"title":"Hello"}');
  }
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

it('names a rule after its `name`, or its position in `content`', async () => {
  const loaders = await getContentSourceLoaders({
    content: {
      rules: [
        { format: 'icu', content: '/first/{{locale}}.json', name: 'Messages' },
        { format: 'icu', content: '/second/{{locale}}.json' },
        { content: { list: async () => [] } },
      ],
    },
    plugins: [{ name: 'my-plugin', loadDictionaries: () => [] }],
    system: { baseDir },
    internationalization: { locales: ['en'], defaultLocale: 'en' },
  } as unknown as IntlayerConfig);

  expect(loaders.map(({ name, type }) => [name, type])).toEqual([
    ['Messages', 'rule'],
    ['content source 2', 'rule'],
    ['content source 3', 'rule'],
    ['my-plugin', 'plugin'],
  ]);
});
