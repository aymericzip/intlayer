import { readFileSync } from 'node:fs';
import { getPackageJsonPath } from '@intlayer/config/utils';
import {
  detectProjectFramework,
  type ProjectFramework,
} from '@intlayer/engine/cli';

type PackageDependencies = Partial<
  Record<'dependencies' | 'devDependencies', Record<string, string>>
>;

/**
 * Framework of the project, read from the nearest `package.json`.
 *
 * @param baseDir - Root directory of the project.
 * @returns The framework id, or `undefined` when it is unknown or the
 * `package.json` cannot be read: the push goes on without it.
 */
export const getProjectFramework = (
  baseDir: string
): ProjectFramework | undefined => {
  try {
    const { packageJsonPath } = getPackageJsonPath(baseDir);
    const { dependencies, devDependencies } = JSON.parse(
      readFileSync(packageJsonPath, 'utf8')
    ) as PackageDependencies;

    return detectProjectFramework({ ...dependencies, ...devDependencies });
  } catch {
    return undefined;
  }
};
