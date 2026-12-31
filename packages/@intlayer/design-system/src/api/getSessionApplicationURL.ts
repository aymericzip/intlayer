import type { SessionAPI } from '@intlayer/backend-contract/session';
import { getApplicationURLs } from '@intlayer/config/client';

type ApplicationSession =
  | Pick<SessionAPI, 'project' | 'environment'>
  | null
  | undefined;

/**
 * URLs the application is served on in the selected environment, the main one
 * first. An environment without its own URL uses those of the project, which are
 * production's.
 *
 * @param session - Session of the user.
 */
export const getSessionApplicationURLs = (
  session: ApplicationSession
): string[] => {
  const environment = session?.environment;
  const environmentURLs = environment?.isDefault
    ? []
    : getApplicationURLs(environment?.configuration?.editor);

  return environmentURLs.length > 0
    ? environmentURLs
    : getApplicationURLs(session?.project?.configuration?.editor);
};

/**
 * Main URL of the application in the selected environment.
 *
 * @param session - Session of the user.
 * @returns `undefined` when neither the environment nor the project has one.
 */
export const getSessionApplicationURL = (
  session: ApplicationSession
): string | undefined => getSessionApplicationURLs(session)[0];
