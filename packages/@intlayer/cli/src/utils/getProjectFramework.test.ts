import { afterEach, beforeEach, expect, it } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getProjectFramework } from './getProjectFramework';

let projectDirectory: string;

beforeEach(() => {
  projectDirectory = mkdtempSync(join(tmpdir(), 'project-framework-'));
});

afterEach(() => {
  rmSync(projectDirectory, { recursive: true, force: true });
});

const writePackageJson = (content: string) =>
  writeFileSync(join(projectDirectory, 'package.json'), content);

it('reads the dev dependencies too', () => {
  writePackageJson(
    JSON.stringify({
      dependencies: { intlayer: 'latest' },
      devDependencies: { svelte: 'latest' },
    })
  );

  expect(getProjectFramework(projectDirectory)).toBe('svelte');
});

it('returns undefined for an unreadable package.json', () => {
  writePackageJson('{ invalid');

  expect(getProjectFramework(projectDirectory)).toBeUndefined();
});
