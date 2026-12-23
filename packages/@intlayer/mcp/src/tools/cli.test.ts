import { describe, expect, it } from 'bun:test';
import { toListGitFilesOptions } from './cli';

describe('toListGitFilesOptions', () => {
  it('keeps the compared refs and the enabled modes', () => {
    expect(
      toListGitFilesOptions({
        gitDiff: true,
        gitDiffBase: 'origin/develop',
        gitDiffCurrent: 'feature',
        uncommitted: false,
        untracked: true,
      })
    ).toEqual({
      mode: ['gitDiff', 'untracked'],
      baseRef: 'origin/develop',
      currentRef: 'feature',
    });
  });

  it('filters nothing without git options', () => {
    expect(toListGitFilesOptions(undefined)).toBeUndefined();
  });
});
