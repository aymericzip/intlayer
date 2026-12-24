import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

/** Packages providing the `intlayer` binary, in resolution order. */
const INTLAYER_CLI_PACKAGES = ['intlayer', '@intlayer/cli'] as const;

/**
 * Version of the `intlayer` CLI installed for a project (searched in the
 * `node_modules` Node reads from the project, so hoisted monorepo installs are
 * found), or `undefined` when none is installed. `require.resolve` is avoided:
 * it caches paths, which go stale once the packages are upgraded.
 */
export const getInstalledIntlayerVersion = (
  projectDir: string
): string | undefined => {
  const projectRequire = createRequire(join(projectDir, 'package.json'));

  for (const packageName of INTLAYER_CLI_PACKAGES) {
    for (const directory of projectRequire.resolve.paths(packageName) ?? []) {
      try {
        const { version } = JSON.parse(
          readFileSync(join(directory, packageName, 'package.json'), 'utf8')
        ) as { version?: string };

        if (version) return version;
      } catch {
        // Not installed there
      }
    }
  }

  return undefined;
};
