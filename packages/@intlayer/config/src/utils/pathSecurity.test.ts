import { describe, expect, it } from 'bun:test';
import { resolve } from 'node:path';
import { assertPathInProject, assertPathWithin } from './pathSecurity';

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

describe('assertPathInProject', () => {
  const configuration = {
    system: { baseDir: resolve('/repo/apps/web') },
    content: { codeDirectories: [resolve('/repo/packages/ds/src')] },
  };

  it('accepts the project and the code its rules name', () => {
    expect(() =>
      assertPathInProject(
        resolve('/repo/apps/web/src/a.content.ts'),
        configuration
      )
    ).not.toThrow();
    expect(() =>
      assertPathInProject(
        resolve('/repo/packages/ds/src/button.content.ts'),
        configuration
      )
    ).not.toThrow();
  });

  it('refuses the paths outside of them', () => {
    expect(() =>
      assertPathInProject(resolve('/repo/packages/ds/a.json'), configuration)
    ).toThrow('Path traversal detected');
  });
});
