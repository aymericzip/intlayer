import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { installMissingPackages } from './installMissingPackages';

const { installPackagesMock } = vi.hoisted(() => ({
  installPackagesMock: vi.fn(),
}));

vi.mock('./packageManager', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./packageManager')>()),
  detectPackageManager: () => 'npm',
  installPackages: installPackagesMock,
}));

vi.mock('@intlayer/config/logger', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/config/logger')>()),
  logger: vi.fn(),
}));

describe('installMissingPackages', () => {
  let rootDir: string;

  beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), 'intlayer-install-'));
    await writeFile(
      join(rootDir, 'package.json'),
      JSON.stringify({
        dependencies: { intlayer: '^9.0.0' },
        devDependencies: { '@intlayer/ai': '^9.0.0' },
      }),
      'utf8'
    );
    installPackagesMock.mockReset();
  });

  afterEach(async () => {
    await rm(rootDir, { recursive: true, force: true });
  });

  it('installs only the undeclared packages, pinning the Intlayer ones', async () => {
    const installedPackages = await installMissingPackages(
      rootDir,
      ['@intlayer/ai', '@intlayer/analytics', '@ai-sdk/mistral'],
      { version: '9.12.0', isDev: true }
    );

    expect(installedPackages).toEqual([
      '@intlayer/analytics',
      '@ai-sdk/mistral',
    ]);
    expect(installPackagesMock).toHaveBeenCalledWith(
      rootDir,
      ['@intlayer/analytics@9.12.0', '@ai-sdk/mistral'],
      'npm',
      true
    );
  });

  it('installs as runtime dependencies by default', async () => {
    await installMissingPackages(rootDir, ['@intlayer/analytics']);

    expect(installPackagesMock).toHaveBeenCalledWith(
      rootDir,
      ['@intlayer/analytics'],
      'npm',
      false
    );
  });

  it('skips the install when every package is declared', async () => {
    const installedPackages = await installMissingPackages(rootDir, [
      'intlayer',
      '@intlayer/ai',
    ]);

    expect(installedPackages).toEqual([]);
    expect(installPackagesMock).not.toHaveBeenCalled();
  });

  it('does not throw when the install fails', async () => {
    installPackagesMock.mockImplementation(() => {
      throw new Error('install failed');
    });

    await expect(
      installMissingPackages(rootDir, ['@intlayer/analytics'])
    ).resolves.toEqual(['@intlayer/analytics']);
  });
});
