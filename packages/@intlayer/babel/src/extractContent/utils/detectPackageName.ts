import { existsSync, readFileSync } from 'node:fs';
import { getPackageJsonPath } from '@intlayer/config/utils';
import {
  COMPAT_PACKAGE_NAMES,
  type PackageName,
  packageList,
} from './constants';

/**
 * Detects which intlayer package is used in the project by reading package.json.
 * A framework package comes first, then the one behind a compat adapter
 * (`@intlayer/vue-i18n` → `vue-intlayer`), then `intlayer`.
 */
export const detectPackageName = (searchDir: string): PackageName => {
  const { packageJsonPath } = getPackageJsonPath(searchDir);

  if (existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
      const allDeps = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
        ...pkg.peerDependencies,
      };

      const frameworkPackageName = packageList.find(
        (packageName) => packageName !== 'intlayer' && allDeps[packageName]
      );

      if (frameworkPackageName) return frameworkPackageName;

      const compatPackageName = Object.keys(COMPAT_PACKAGE_NAMES).find(
        (packageName) => allDeps[packageName]
      );

      if (compatPackageName) return COMPAT_PACKAGE_NAMES[compatPackageName];
    } catch {
      // Ignore JSON errors
    }
  }

  return 'intlayer';
};
