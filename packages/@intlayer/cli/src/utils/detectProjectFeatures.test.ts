import { afterEach, beforeEach, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { detectProjectFeatures } from './detectProjectFeatures';

let baseDir: string;

beforeEach(() => {
  baseDir = mkdtempSync(join(tmpdir(), 'project-features-'));
  writeFileSync(join(baseDir, 'package.json'), '{}');
});

afterEach(() => {
  rmSync(baseDir, { recursive: true, force: true });
});

const installPackage = (packageName: string) => {
  const packageDirectory = join(baseDir, 'node_modules', packageName);
  mkdirSync(packageDirectory, { recursive: true });
  writeFileSync(
    join(packageDirectory, 'package.json'),
    JSON.stringify({ name: packageName, version: '1.0.0' })
  );
};

const detect = (configuration: Partial<IntlayerConfig> = {}) =>
  detectProjectFeatures({
    ...configuration,
    system: { baseDir },
  } as IntlayerConfig);

it('detects nothing in a project that only has content', () => {
  expect(detect()).toEqual([]);
});

it('detects the features declared in the configuration', () => {
  expect(detect({ database: {}, flags: {}, experiments: {} })).toEqual([
    'database',
    'flags',
    'experiments',
  ]);
});

it('detects the installed packages, even turned off in development', () => {
  installPackage('@intlayer/db');
  installPackage('@intlayer/analytics');

  expect(
    detect({ analytics: { enabled: false } as IntlayerConfig['analytics'] })
  ).toEqual(['database', 'analytics']);
});
