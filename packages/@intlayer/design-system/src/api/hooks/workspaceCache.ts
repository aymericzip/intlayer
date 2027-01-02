import type { SessionAPI } from '@intlayer/backend-contract/session';
import type { QueryClient } from '@tanstack/react-query';

/**
 * First key of the queries tied to the account or the instance: their data is
 * the same in every organization and project.
 */
const WORKSPACE_INDEPENDENT_QUERY_KEYS: ReadonlySet<unknown> = new Set([
  'session',
  'organizations',
  'deviceSessions',
  'listAccounts',
  'listPasskeys',
  'oAuth2AccessToken',
  'analyticsToken',
  'setupStatus',
  'instance',
  'github',
  'gitlab',
  'bitbucket',
  'codeberg',
  'gitee',
]);

type WorkspaceSelection = Partial<
  Pick<SessionAPI, 'organization' | 'project' | 'environment'>
>;

/**
 * Applies an organization or project switch to the cache: patches the session,
 * then drops the data of the previous workspace. Displayed queries are fetched
 * again, the other ones when they are next displayed.
 */
export const switchWorkspaceCache = (
  queryClient: QueryClient,
  selection: WorkspaceSelection
): void => {
  const session = queryClient.getQueryData<SessionAPI>(['session']);

  queryClient.setQueryData(['session'], { ...(session ?? {}), ...selection });

  // Not awaited: the switch is done, whatever the time taken by the requests
  void queryClient.resetQueries({
    predicate: ({ queryKey }) =>
      !WORKSPACE_INDEPENDENT_QUERY_KEYS.has(queryKey[0]),
  });
};
