import { readCliSessionToken } from '@intlayer/cli';
import { getConfiguration } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { LocalSession } from './apiAuth';

/**
 * Project the user last signed in from. The server may be started from
 * another directory, where the session would not be found.
 */
let activeProjectRoot: string | undefined;

/**
 * Makes the API tools use the session of a project.
 *
 * @param projectRoot - Root directory of the project.
 */
export const setActiveProjectRoot = (projectRoot: string): void => {
  activeProjectRoot = projectRoot;
};

/**
 * Configuration of a local project.
 *
 * @param projectRoot - Root directory, defaults to the project last signed in
 *   from, then to the working directory.
 */
export const getLocalConfiguration = (
  projectRoot: string | undefined = activeProjectRoot
): IntlayerConfig =>
  getConfiguration(projectRoot ? { baseDir: projectRoot } : undefined);

/**
 * Session stored by `intlayer login` or by the intlayer-login tool, shared
 * with the CLI and the visual editor.
 *
 * @returns The session, or `undefined` when absent or expired.
 */
export const getLocalSession = async (): Promise<LocalSession | undefined> => {
  const configuration = getLocalConfiguration();
  const session = await readCliSessionToken(configuration);

  return session
    ? {
        sessionToken: session.token,
        backendURL: configuration.auth.backendURL,
      }
    : undefined;
};
