import { describe, expect, it, vi } from 'bun:test';
import {
  countMajorsBehind,
  getDistTag,
  getMigrationGuides,
  getUpgradeCliOptions,
  getUpgradeDirectories,
  getUpgradeWarning,
} from './upgradeIntlayer';

vi.mock('vscode', () => ({
  env: {},
  ShellExecution: class {},
  Task: class {},
  TaskScope: {},
  tasks: {},
  Uri: {},
  window: {},
}));
vi.mock('@intlayer/engine/cli', () => ({
  detectPackageManager: () => 'npm',
  findLockFileDir: (directory: string) =>
    directory.startsWith('/monorepo') ? '/monorepo' : null,
}));
vi.mock('./envStore', () => ({ getSelectedEnvironment: () => undefined }));

describe('countMajorsBehind', () => {
  it('counts the major versions crossed, from versions or ranges', () => {
    expect(countMajorsBehind('9.10.0', '10.0.0-canary.0')).toBe(1);
    expect(countMajorsBehind('^6.1.0', '^10.0.0')).toBe(4);
    expect(countMajorsBehind('9.1.0', '9.8.0')).toBe(0);
    expect(countMajorsBehind('11.0.0', '10.0.0')).toBe(0);
  });
});

describe('getUpgradeCliOptions', () => {
  it('runs the CLI of the target dist-tag, not the installed one', () => {
    expect(getUpgradeCliOptions(getDistTag('10.0.0'))).toEqual({
      args: ['upgrade'],
      remote: true,
      version: 'latest',
    });
    expect(getUpgradeCliOptions(getDistTag('10.0.0-canary.0'))).toEqual({
      args: ['upgrade', '--tag', 'canary'],
      remote: true,
      version: 'canary',
    });
  });
});

describe('getMigrationGuides', () => {
  const getUrls = (installedVersion: string) =>
    getMigrationGuides(installedVersion, '10.0.0').map(({ url }) =>
      url.split('/').pop()
    );

  it('lists one guide per major version crossed', () => {
    expect(getUrls('9.8.0')).toEqual(['v10']);
    expect(getUrls('6.0.0')).toEqual(['v7', 'v8', 'v9', 'v10']);
  });

  it('starts at the oldest documented version', () => {
    expect(getUrls('3.0.0')[0]).toBe('v6');
  });

  it('falls back to the target version when no major is crossed', () => {
    expect(getUrls('10.0.0')).toEqual(['v10']);
  });
});

describe('getUpgradeDirectories', () => {
  it('upgrades a monorepo once, from its root', () => {
    expect(
      getUpgradeDirectories(['/monorepo/apps/a', '/monorepo/apps/b', '/app'])
    ).toEqual(['/monorepo', '/app']);
  });
});

describe('getUpgradeWarning', () => {
  const result = {
    previousVersion: '9.8.0',
    currentVersion: '10.0.0',
    targetVersion: '10.0.0',
    exitCode: 0,
  };

  it('stays silent when the upgrade succeeded', () => {
    expect(getUpgradeWarning(result)).toBeUndefined();
  });

  it('reports a failed command or packages left on the old major', () => {
    expect(getUpgradeWarning({ ...result, exitCode: 1 })).toContain(
      'did not complete'
    );
    expect(getUpgradeWarning({ ...result, currentVersion: '9.8.0' })).toContain(
      'did not complete'
    );
  });

  it('points to the older guides when major versions were skipped', () => {
    expect(
      getUpgradeWarning({ ...result, previousVersion: '6.1.0' })
    ).toContain('follow the migration guides');
  });
});
