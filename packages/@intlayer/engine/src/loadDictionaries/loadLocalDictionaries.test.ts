import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { loadLocalDictionaries } from './loadLocalDictionaries';

vi.mock('./loadContentDeclaration', () => ({
  loadContentDeclarations: async () => [
    {
      key: 'cart',
      format: 'icu',
      content: { items: '{count, plural, one {# item} other {# items}}' },
    },
  ],
}));

let baseDir: string;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-local-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

it('formats a reloaded declaration like the first load does', async () => {
  const [dictionary] = await loadLocalDictionaries(
    join(baseDir, 'src', 'cart.content.json'),
    {
      internationalization: { locales: ['en'], defaultLocale: 'en' },
      system: { baseDir, dictionariesDir: join(baseDir, 'dictionary') },
    } as unknown as IntlayerConfig
  );

  expect(dictionary).toMatchObject({
    format: 'intlayer',
    filePath: 'src/cart.content.json',
    content: { items: { nodeType: 'plural' } },
  });
});
