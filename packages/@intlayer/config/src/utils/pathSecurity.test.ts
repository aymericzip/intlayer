import { describe, expect, it } from 'bun:test';
import { resolve } from 'node:path';
import { assertPathWithin } from './pathSecurity';

describe('assertPathWithin', () => {
  const baseDir = resolve('/project');

  it('accepts the base directory and the paths inside it', () => {
    expect(() => assertPathWithin(baseDir, baseDir)).not.toThrow();
    expect(() =>
      assertPathWithin(resolve(baseDir, 'messages/en.json'), baseDir)
    ).not.toThrow();
  });

  it('refuses the paths climbing out of it', () => {
    expect(() =>
      assertPathWithin(resolve(baseDir, '../evil.json'), baseDir)
    ).toThrow('Path traversal detected');
    expect(() =>
      assertPathWithin(resolve('/project-other/a.json'), baseDir)
    ).toThrow('Path traversal detected');
  });

  it('accepts any path under the root', () => {
    expect(() =>
      assertPathWithin(resolve('/tmp/project/a.json'), resolve('/'))
    ).not.toThrow();
  });
});
