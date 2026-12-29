import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import {
  bundleServerEntry,
  isServerEntryOutdated,
  SERVER_ENTRY_FILE_NAME,
} from '@intlayer/config/file';
import { getAlias } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';

/** Code `intlayer live` runs: the functions of the `.db` files. */
const HANDLER_CODE = `import { createDBHandler } from '@intlayer/db/handler';

export const handleDatabaseRequest = createDBHandler();
`;

/** Errors of a disk that can't be written: a container, a read-only release. */
const READ_ONLY_ERROR_CODES = ['EROFS', 'EACCES', 'EPERM'];

/** Bundles being written, by directory: two calls share one. */
const pendingBundles = new Map<string, Promise<string>>();

/**
 * Whether `intlayer live` runs the functions of the `.db` files for the
 * browser: `database.exposeFunctions` and `liveContent.enabled` are both on.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const isDatabaseServedByLive = ({
  database,
  liveContent,
}: Pick<IntlayerConfig, 'database' | 'liveContent'>): boolean =>
  Boolean(liveContent?.enabled && database?.exposeFunctions);

/**
 * Bundles the functions of the `.db` files in `.intlayer/database/live`, unless
 * they are up to date. `intlayer build` writes them, so that `intlayer live`
 * runs in a read-only container without the sources.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @returns The absolute path of the module exporting `handleDatabaseRequest`.
 */
export const ensureDatabaseHandler = async (
  configuration: IntlayerConfig
): Promise<string> => {
  const { baseDir, mainDir } = configuration.system;
  const outputDirectory = join(dirname(mainDir), 'database', 'live');
  const handlerPath = join(outputDirectory, SERVER_ENTRY_FILE_NAME);

  if (!(await isServerEntryOutdated(outputDirectory, baseDir))) {
    return handlerPath;
  }

  let bundle = pendingBundles.get(outputDirectory);

  if (!bundle) {
    bundle = bundleServerEntry({
      code: HANDLER_CODE,
      baseDir,
      outputDirectory,
      alias: getAlias({
        configuration,
        format: configuration.system.outputFormat.includes('esm')
          ? 'esm'
          : 'cjs',
        formatter: (path) => resolve(baseDir, path),
      }),
    })
      .catch((error: NodeJS.ErrnoException) => {
        const isReadOnly = READ_ONLY_ERROR_CODES.includes(error.code ?? '');

        // The bundle of the build is the one deployed
        if (isReadOnly && existsSync(handlerPath)) return handlerPath;

        throw error;
      })
      .finally(() => pendingBundles.delete(outputDirectory));
    pendingBundles.set(outputDirectory, bundle);
  }

  return bundle;
};
