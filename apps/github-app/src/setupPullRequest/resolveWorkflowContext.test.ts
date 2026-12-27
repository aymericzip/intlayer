import { describe, expect, it } from 'bun:test';
import { resolveWorkflowContext } from './resolveWorkflowContext';

const resolve = (files: Record<string, string>) =>
  resolveWorkflowContext(
    Object.keys(files),
    async (path) => files[path] ?? null
  );

describe('resolveWorkflowContext', () => {
  it('ignores a repository without configuration', async () => {
    expect(
      await resolve({
        'package.json': '{}',
        'node_modules/intlayer/intlayer.config.ts': '',
      })
    ).toBeNull();
  });

  it('runs a single project at the root, with its lock file', async () => {
    expect(
      await resolve({
        'intlayer.config.ts': '',
        'package.json': '{}',
        'pnpm-lock.yaml': '',
      })
    ).toEqual({
      packageManager: 'pnpm',
      options: {
        isMonorepo: false,
        hasLockFile: true,
        hasPackageManagerVersion: false,
      },
    });
  });

  it('reads the declared package manager without a lock file', async () => {
    expect(
      await resolve({
        'intlayer.config.ts': '',
        'package.json': '{"packageManager":"yarn@4.0.0"}',
      })
    ).toEqual({
      packageManager: 'yarn',
      options: {
        isMonorepo: false,
        hasLockFile: false,
        hasPackageManagerVersion: true,
      },
    });
  });

  it('runs a workspace from its root', async () => {
    expect(
      await resolve({
        'apps/web/intlayer.config.ts': '',
        'package.json': '{"workspaces":["apps/*"]}',
        'bun.lock': '',
      })
    ).toEqual({
      packageManager: 'bun',
      options: {
        isMonorepo: true,
        hasLockFile: true,
        hasPackageManagerVersion: false,
      },
    });
  });

  it('runs inside a nested project when the root has no manifest', async () => {
    expect(
      await resolve({
        'frontend/intlayer.config.ts': '',
        'frontend/package.json': '{}',
        'frontend/yarn.lock': '',
      })
    ).toEqual({
      packageManager: 'yarn',
      options: {
        workingDirectory: 'frontend',
        hasLockFile: true,
        hasPackageManagerVersion: false,
      },
    });
  });
});
