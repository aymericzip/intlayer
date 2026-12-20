import { installMissingPackages } from './utils/installMissingPackages';

/**
 * Packages of Intlayer Database: the `@intlayer/db` client and `zod`, which
 * the table schemas of `intlayer.config.ts` are declared with.
 */
export const DATABASE_PACKAGE_NAMES = ['@intlayer/db', 'zod'];

/**
 * Installs the Intlayer Database packages as runtime dependencies of the
 * project. `@intlayer/db` is pinned to `version` when given; `zod` takes the
 * latest. Packages already declared are left as is.
 */
export const installDatabasePackages = async (
  rootDir: string,
  version?: string
): Promise<void> => {
  await installMissingPackages(rootDir, DATABASE_PACKAGE_NAMES, { version });
};
