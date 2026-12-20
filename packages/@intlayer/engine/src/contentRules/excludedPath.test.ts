import { describe, expect, it } from 'bun:test';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import { getExclusionGlobs, isPathExcluded } from './excludedPath';

// The directories above the project are named as build outputs on purpose
const baseDir = '/home/me/build/out/app';

const isExcluded = (
  filePath: string,
  excludedPath: string[] = EXCLUDED_PATHS,
  directory?: string
) =>
  isPathExcluded(`${baseDir}/${filePath}`, {
    baseDir,
    directory: directory && `${baseDir}/${directory}`,
    excludedPath,
  });

describe('isPathExcluded', () => {
  it.each([
    '.next/server/app/hero.content.json',
    'out/fr/common.json',
    'apps/web/out/fr/common.json',
    'dist/hero.content.ts',
    'build/hero.content.ts',
    '.open-next/hero.content.ts',
    '.output/server/hero.content.ts',
    '.svelte-kit/hero.content.ts',
    '.angular/cache/hero.content.ts',
    '.astro/hero.content.ts',
    'node_modules/pkg/hero.content.ts',
    'src/hero.test.content.ts',
  ])('excludes %s by default', (filePath) => {
    expect(isExcluded(filePath)).toBe(true);
  });

  it.each([
    'src/hero.content.ts',
    'src/outlet/hero.content.ts',
    'src/checkout/hero.content.ts',
    'src/builder/hero.content.ts',
    'messages/fr.json',
  ])('keeps %s by default', (filePath) => {
    expect(isExcluded(filePath)).toBe(false);
  });

  it('reads a path from the project root, and a name at any depth', () => {
    const excludedPath = ['src/legacy/**', './vendor', 'generated'];

    expect(isExcluded('src/legacy/a.content.ts', excludedPath)).toBe(true);
    expect(isExcluded('lib/src/legacy/a.content.ts', excludedPath)).toBe(false);
    expect(isExcluded('vendor/a.content.ts', excludedPath)).toBe(true);
    expect(isExcluded('src/vendor/a.content.ts', excludedPath)).toBe(false);
    expect(isExcluded('src/generated/a.content.ts', excludedPath)).toBe(true);
  });

  it('supports wildcards and alternatives', () => {
    const excludedPath = ['**/{tmp,old}-*/**'];

    expect(isExcluded('src/tmp-1/a.content.ts', excludedPath)).toBe(true);
    expect(isExcluded('src/new-1/a.content.ts', excludedPath)).toBe(false);
  });

  it('applies below an explicit directory only', () => {
    const list = (filePath: string) =>
      isExcluded(filePath, EXCLUDED_PATHS, 'shared/dist');

    expect(list('shared/dist/a.content.ts')).toBe(false);
    expect(list('shared/dist/node_modules/a.content.ts')).toBe(true);
    expect(list('shared/dist/dist/a.content.ts')).toBe(true);
  });
});

describe('getExclusionGlobs', () => {
  it('only keeps what any directory can skip', () => {
    expect(getExclusionGlobs(['**/out/**', 'dist', 'src/legacy/**'])).toEqual([
      '**/out/**',
      '**/dist',
      '**/dist/**',
    ]);
  });
});
