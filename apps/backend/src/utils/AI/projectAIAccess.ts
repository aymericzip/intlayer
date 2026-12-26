import type { Permission } from '@utils/permissions';
import { assertPermission } from '@utils/sessionGuards';
import type { Session } from '@/types/session.types';

/**
 * Checks that the member may use the AI credits of the selected project: only
 * to write what they are allowed to. Without a project, nothing is shared.
 * Access keys (CLI, CI) and the demo account, which only reads the result,
 * are not concerned.
 *
 * @param session - Session of the request.
 * @param permission - Permission of the content the AI helps to write.
 * @param targets - Targets read by the role policies.
 * @throws GenericError `PERMISSION_DENIED`.
 */
export const assertProjectAIAccess = <
  AIPermission extends Extract<Permission, 'dictionary:write' | 'tag:write'>,
>(
  session: Session | null | undefined,
  permission: AIPermission,
  ...targets: Parameters<typeof assertPermission<AIPermission>> extends [
    unknown,
    unknown,
    ...infer Targets,
  ]
    ? Targets
    : never
): void => {
  if (!session?.project || session.accessKeyId || session.isDemo) return;

  assertPermission<AIPermission>(session, permission, ...(targets as never));
};
