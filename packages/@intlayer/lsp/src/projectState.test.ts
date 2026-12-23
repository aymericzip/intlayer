import { describe, expect, it } from 'bun:test';
import { findEnclosingFolder } from './projectState';

describe('findEnclosingFolder', () => {
  const folders = ['/work/app', '/work/application', '/work/app/packages/ui'];

  it('finds the deepest folder holding a directory', () => {
    expect(findEnclosingFolder(folders, '/work/app/packages/ui/src')).toBe(
      '/work/app/packages/ui'
    );
    expect(findEnclosingFolder(folders, '/work/application/src')).toBe(
      '/work/application'
    );
    expect(findEnclosingFolder(folders, '/work/app')).toBe('/work/app');
  });

  it('finds nothing outside of the folders', () => {
    expect(findEnclosingFolder(folders, '/elsewhere')).toBeUndefined();
  });
});
