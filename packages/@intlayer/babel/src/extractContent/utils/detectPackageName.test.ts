import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { detectPackageName } from './detectPackageName';

describe('detectPackageName', () => {
  let projectDir: string;

  beforeEach(() => {
    projectDir = mkdtempSync(join(tmpdir(), 'detect-package-name-'));
  });

  afterEach(() => {
    rmSync(projectDir, { recursive: true, force: true });
  });

  const detectWith = (...packageNames: string[]) => {
    writeFileSync(
      join(projectDir, 'package.json'),
      JSON.stringify({
        dependencies: Object.fromEntries(
          packageNames.map((packageName) => [packageName, '*'])
        ),
      })
    );

    return detectPackageName(projectDir);
  };

  it('returns the framework package of the project', () => {
    expect(detectWith('intlayer', 'vue-intlayer')).toBe('vue-intlayer');
  });

  it('returns the package behind a compat adapter', () => {
    expect(detectWith('@intlayer/vue-i18n')).toBe('vue-intlayer');
    expect(detectWith('intlayer', '@intlayer/next-intl')).toBe('next-intlayer');
  });

  it('prefers an installed framework package to a compat adapter', () => {
    expect(detectWith('@intlayer/use-intl', 'next-intlayer')).toBe(
      'next-intlayer'
    );
  });

  it('falls back to intlayer', () => {
    expect(detectWith('intlayer')).toBe('intlayer');
    expect(detectWith('react')).toBe('intlayer');
  });
});
