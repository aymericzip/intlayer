import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { ListGitFilesOptions } from '@intlayer/engine/cli';

const listGitFiles =
  vi.fn<(options: ListGitFilesOptions) => Promise<string[]>>();

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: () => ({ system: { baseDir: '/repository/apps/web' } }),
}));
vi.mock('@intlayer/engine/cli', () => ({ listGitFiles }));
vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: () => ({
    home: [{ key: 'home', content: {}, filePath: 'src/home.content.ts' }],
    about: [{ key: 'about', content: {}, filePath: 'src/about.content.ts' }],
    header: [
      {
        key: 'header',
        content: {},
        filePath: 'src/header.content.json',
        componentFilePath: 'src/Header.tsx',
      },
    ],
    remote: [{ key: 'remote', content: {} }],
  }),
}));

const { getTargetUnmergedDictionaries } = await import('./getTargetDictionary');

const getKeys = async (gitOptions: ListGitFilesOptions) =>
  (await getTargetUnmergedDictionaries({ gitOptions })).map(({ key }) => key);

describe('getTargetUnmergedDictionaries with git options', () => {
  beforeEach(() => {
    listGitFiles.mockReset();
  });

  it('keeps the dictionaries of the changed files of the project', async () => {
    listGitFiles.mockResolvedValue([
      '/repository/apps/web/src/home.content.ts',
      '/repository/apps/admin/src/about.content.ts',
    ]);

    expect(await getKeys({ mode: ['gitDiff'], absolute: true })).toEqual([
      'home',
    ]);
  });

  it('keeps the dictionaries extracted from a changed component', async () => {
    listGitFiles.mockResolvedValue(['/repository/apps/web/src/Header.tsx']);

    expect(await getKeys({ mode: ['gitDiff'] })).toEqual(['header']);
  });

  it('always compares absolute paths', async () => {
    listGitFiles.mockResolvedValue([]);

    expect(await getKeys({ mode: ['uncommitted'], absolute: false })).toEqual(
      []
    );
    expect(listGitFiles).toHaveBeenCalledWith({
      mode: ['uncommitted'],
      absolute: true,
    });
  });
});
