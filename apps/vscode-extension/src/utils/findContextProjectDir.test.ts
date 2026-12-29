import { describe, expect, it } from 'bun:test';
import { dirname, join, resolve } from 'node:path';
import { findContextProjectDir, isContextFile } from './findContextProjectDir';

const workspaceDir = resolve('/monorepo');
const websiteDir = join(workspaceDir, 'apps/website');

/** Stands for the lookup of the closest configuration file. */
const createFindProjectRoot =
  (projectDirs: string[]) =>
  (filePath: string): string | undefined =>
    projectDirs.find(
      (projectDir) =>
        dirname(filePath) === projectDir ||
        filePath.startsWith(join(projectDir, 'src'))
    );

const findProjectRoot = createFindProjectRoot([websiteDir]);

describe('findContextProjectDir', () => {
  it('follows the project of the active file', () => {
    expect(
      findContextProjectDir(
        join(websiteDir, 'src/app.tsx'),
        [workspaceDir],
        findProjectRoot
      )
    ).toBe(websiteDir);
  });

  it('finds no project at the root of a monorepo', () => {
    expect(
      findContextProjectDir(
        join(workspaceDir, 'README.md'),
        [workspaceDir],
        findProjectRoot
      )
    ).toBeUndefined();
    expect(
      findContextProjectDir(undefined, [workspaceDir], findProjectRoot)
    ).toBeUndefined();
  });

  it('falls back to the project opened as the workspace', () => {
    expect(
      findContextProjectDir(undefined, [websiteDir], findProjectRoot)
    ).toBe(websiteDir);
  });

  it('does not choose between several workspace folders', () => {
    expect(
      findContextProjectDir(
        undefined,
        [websiteDir, workspaceDir],
        findProjectRoot
      )
    ).toBeUndefined();
  });
});

describe('isContextFile', () => {
  it('ignores dependencies and files outside the workspace', () => {
    const isContext = (filePath: string): boolean =>
      isContextFile(filePath, [workspaceDir]);

    expect(isContext(join(websiteDir, 'src/app.tsx'))).toBe(true);
    expect(isContext(join(websiteDir, 'node_modules/react/index.js'))).toBe(
      false
    );
    expect(isContext(resolve('/other/app.tsx'))).toBe(false);
  });
});
