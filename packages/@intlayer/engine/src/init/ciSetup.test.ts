import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setupCIPipelines } from './ciSetup';

describe('setupCIPipelines', () => {
  let projectDir: string;

  const setRemote = (url: string): void => {
    spawnSync('git', ['init'], { cwd: projectDir });
    spawnSync('git', ['remote', 'add', 'origin', url], { cwd: projectDir });
  };
  const hasFile = (filePath: string): boolean =>
    existsSync(join(projectDir, filePath));

  beforeEach(() => {
    projectDir = mkdtempSync(join(tmpdir(), 'intlayer-ci-'));
    writeFileSync(join(projectDir, 'package.json'), '{}');
  });

  afterEach(() => {
    rmSync(projectDir, { recursive: true, force: true });
  });

  it.each([
    ['git@github.com:acme/web.git', '.github/workflows/intlayer-fill.yml'],
    ['https://gitlab.acme.com/a/b/web.git', '.gitlab/intlayer.gitlab-ci.yml'],
    ['git@bitbucket.org:acme/web.git', 'bitbucket-pipelines.yml'],
    ['https://codeberg.org/acme/web', '.forgejo/workflows/intlayer-fill.yml'],
  ])(
    'writes the pipeline of the provider of %s',
    async (remoteUrl, filePath) => {
      setRemote(remoteUrl);
      await setupCIPipelines(projectDir, 'npm');

      expect(hasFile(filePath)).toBe(true);
      expect(hasFile('.github')).toBe(filePath.startsWith('.github'));
    }
  );

  it('falls back to GitHub without a remote', async () => {
    await setupCIPipelines(projectDir, 'npm');

    expect(hasFile('.github/workflows/intlayer-test.yml')).toBe(true);
  });

  it('prefers the given provider to the remote', async () => {
    setRemote('git@github.com:acme/web.git');
    await setupCIPipelines(projectDir, 'npm', 'gitlab');

    expect(hasFile('.github')).toBe(false);
    expect(hasFile('.gitlab-ci.yml')).toBe(true);
  });

  it('never changes an existing pipeline', async () => {
    writeFileSync(join(projectDir, '.gitlab-ci.yml'), 'stages: [build]\n');
    await setupCIPipelines(projectDir, 'npm', 'gitlab');

    expect(readFileSync(join(projectDir, '.gitlab-ci.yml'), 'utf8')).toBe(
      'stages: [build]\n'
    );
    expect(hasFile('.gitlab/intlayer.gitlab-ci.yml')).toBe(true);
  });
});
