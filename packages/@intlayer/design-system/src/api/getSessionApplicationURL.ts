import type { SessionAPI } from '@intlayer/backend-contract/session';

/**
 * URL the application is served on in the selected environment. An environment
 * without its own URL uses the one of the project, which is production's.
 *
 * @param session - Session of the user.
 * @returns `undefined` when neither has one.
 */
export const getSessionApplicationURL = (
  session: Pick<SessionAPI, 'project' | 'environment'> | null | undefined
): string | undefined => {
  const environment = session?.environment;
  const environmentURL = environment?.isDefault
    ? undefined
    : environment?.configuration?.editor?.applicationURL;

  return (
    environmentURL ||
    session?.project?.configuration?.editor?.applicationURL ||
    undefined
  );
};
