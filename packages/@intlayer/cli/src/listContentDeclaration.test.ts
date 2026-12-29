import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: () => ({ system: { baseDir: '/project' } }),
}));

vi.mock('@intlayer/engine/cli', () => ({ prepareIntlayer: async () => {} }));

vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: () => ({
    home: [
      { key: 'home', filePath: 'src/home.content.ts' },
      { key: 'home', filePath: '/project/src/other.content.ts' },
      { key: 'home' },
    ],
  }),
}));

import { listContentDeclarationRows } from './listContentDeclaration';

describe('listContentDeclarationRows', () => {
  it('lists paths relative to the project, whatever the working directory', async () => {
    expect(await listContentDeclarationRows()).toEqual([
      { key: 'home', path: 'src/home.content.ts' },
      { key: 'home', path: 'src/other.content.ts' },
      { key: 'home', path: 'Remote' },
    ]);
  });

  it('lists absolute paths', async () => {
    expect(await listContentDeclarationRows({ absolute: true })).toEqual([
      { key: 'home', path: '/project/src/home.content.ts' },
      { key: 'home', path: '/project/src/other.content.ts' },
      { key: 'home', path: 'Remote' },
    ]);
  });
});
