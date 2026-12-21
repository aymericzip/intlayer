import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EXCLUDED_PATHS } from '../defaultValues/content';
import {
  getCodeDirectories,
  getProjectExclude,
  resolveCodePattern,
} from './codePattern';
import { normalizePath } from './normalizePath';

let rootDirectory: string;
let baseDir: string;

const writeJSON = (path: string, value: unknown): void => {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, JSON.stringify(value));
};

beforeAll(() => {
  // Real path: `require.resolve` returns one
  rootDirectory = realpathSync(
    mkdtempSync(join(tmpdir(), 'intlayer-code-pattern-'))
  );
  baseDir = join(rootDirectory, 'apps', 'web');

  writeJSON(join(baseDir, 'package.json'), { name: 'web' });
  mkdirSync(join(baseDir, 'src'), { recursive: true });
  // Hoisted to the root of the monorepo, as package managers do
  writeJSON(
    join(rootDirectory, 'node_modules', '@my-org', 'ds', 'package.json'),
    { name: '@my-org/ds', main: './dist/index.js' }
  );
});

afterAll(() => {
  rmSync(rootDirectory, { recursive: true, force: true });
});

describe('resolveCodePattern', () => {
  it('keeps the paths of the project', () => {
    expect(resolveCodePattern('src/**/*.tsx', baseDir)).toBe('src/**/*.tsx');
    expect(resolveCodePattern('**/*.tsx', baseDir)).toBe('**/*.tsx');
    expect(resolveCodePattern('../../packages/ds/**', baseDir)).toBe(
      '../../packages/ds/**'
    );
  });

  it('resolves an installed package from the project', () => {
    expect(resolveCodePattern('@my-org/ds/dist/**', baseDir)).toBe(
      '../../node_modules/@my-org/ds/dist/**'
    );
  });

  it('keeps a pattern naming no installed package', () => {
    expect(resolveCodePattern('lib/**', baseDir)).toBe('lib/**');
  });

  it('reads a directory named without a glob as its files', () => {
    expect(resolveCodePattern('@my-org/ds', baseDir)).toBe(
      '../../node_modules/@my-org/ds/**'
    );
    expect(resolveCodePattern('src', baseDir)).toBe('src/**');
    expect(resolveCodePattern('/src/', baseDir)).toBe('/src/**');
    expect(resolveCodePattern(join(baseDir, 'src'), baseDir)).toBe(
      `${normalizePath(join(baseDir, 'src'))}/**`
    );
  });

  it('keeps a file named without a glob', () => {
    expect(resolveCodePattern('package.json', baseDir)).toBe('package.json');
  });
});

describe('getProjectExclude', () => {
  it('is the default list unless a rule without code sets one', () => {
    expect(getProjectExclude([{}, { code: 'src/**', exclude: ['x'] }])).toBe(
      EXCLUDED_PATHS
    );
    expect(
      getProjectExclude([
        { exclude: ['generated'] },
        { format: 'next-intl', exclude: ['dist', 'generated'] },
      ])
    ).toEqual(['generated', 'dist']);
  });
});

describe('getCodeDirectories', () => {
  it('is the project root without rules naming code', () => {
    expect(getCodeDirectories([{}], baseDir)).toEqual([baseDir]);
  });

  it('adds the directory each code pattern starts from', () => {
    const directories = getCodeDirectories(
      [
        { code: 'src/**/*.tsx', exclude: ['src/admin/**'] },
        { code: '../../packages/design-system/src/**' },
        { code: () => '@my-org/ds/dist/**' },
        { code: '**/*.vue' },
        { code: '@my-org/ds' },
      ],
      baseDir
    );

    expect(directories.map(normalizePath)).toEqual([
      normalizePath(baseDir),
      normalizePath(join(baseDir, 'src')),
      normalizePath(join(rootDirectory, 'packages', 'design-system', 'src')),
      normalizePath(
        join(rootDirectory, 'node_modules', '@my-org', 'ds', 'dist')
      ),
      // Named without a glob: the package itself, not its parent
      normalizePath(join(rootDirectory, 'node_modules', '@my-org', 'ds')),
    ]);
  });
});
