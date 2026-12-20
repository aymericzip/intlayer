import { installDatabasePackages } from '@intlayer/engine/cli';
import { resolveProjectRoot } from './init';
import { loadPrompts } from './loadPrompts';

/** Options of {@link initDatabase}. */
export type InitDatabaseOptions = {
  /** Version to install `@intlayer/db` at (the running CLI version). */
  intlayerVersion?: string;
  /** Leaves out the Studio reminder, when the Studio step runs in the same flow. */
  hasStudioStep?: boolean;
};

/** What to do once the packages are installed. */
export const DATABASE_NEXT_STEPS_MESSAGE =
  'Declare your tables in `schemas` and `database.tables` of your config, then run `intlayer config push`. Guide: https://intlayer.org/doc/concept/database';

/** Reminds that the tables live in the Studio project of `auth.clientId`. */
export const DATABASE_CMS_MESSAGE =
  'Intlayer Database stores your tables in your Intlayer Studio project. Run `intlayer init studio` if the project is not connected yet.';

/**
 * Sets up Intlayer Database: installs `@intlayer/db` and `zod`, then prints
 * the next steps. Never prompts.
 */
export const initDatabase = async (
  projectRoot?: string,
  options: InitDatabaseOptions = {}
): Promise<void> => {
  await installDatabasePackages(
    resolveProjectRoot(projectRoot),
    options.intlayerVersion
  );

  const p = await loadPrompts();

  p.log.info(DATABASE_NEXT_STEPS_MESSAGE);

  if (options.hasStudioStep) return;

  p.log.info(DATABASE_CMS_MESSAGE);
};
