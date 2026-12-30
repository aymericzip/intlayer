import { type ErrorCodes, GenericError } from '@utils/errors';
import { hasPermission, type Permission } from '@utils/permissions';
import type { FastifyRequest } from 'fastify';
import type { Session, SessionContext } from '@/types/session.types';

/** Error answered when a session value is missing. */
const MISSING_VALUE_ERROR_CODES = {
  user: 'USER_NOT_DEFINED',
  organization: 'ORGANIZATION_NOT_DEFINED',
  project: 'PROJECT_NOT_DEFINED',
} as const satisfies Partial<Record<keyof Session, ErrorCodes>>;

type SessionValueKey = keyof typeof MISSING_VALUE_ERROR_CODES;

/** Session whose given values are known to be present. */
export type SessionWith<Key extends SessionValueKey> = Session & {
  [ValueKey in Key]-?: NonNullable<Session[ValueKey]>;
};

/** Argument that satisfies the policy of every role for a permission. */
type PermissionContext<RequiredPermission extends Permission> =
  ReturnType<typeof hasPermission<RequiredPermission>> extends (
    context: infer Context
  ) => unknown
    ? Context
    : never;

/** What a permission is checked against, besides the session. */
type PermissionTargets<RequiredPermission extends Permission> = Omit<
  PermissionContext<RequiredPermission>,
  keyof SessionContext
>;

/**
 * Returns the session, its given values narrowed to non-null. Call it inside
 * the `try` of the handler: the `catch` answers the error.
 *
 * @param request - Request to read the session from.
 * @param requiredValues - Values to require, checked in this order.
 * @throws GenericError for the first missing value.
 */
export const requireSession = <Key extends SessionValueKey>(
  request: Pick<FastifyRequest, 'session'>,
  ...requiredValues: [Key, ...Key[]]
): SessionWith<Key> => {
  for (const valueKey of requiredValues) {
    if (!request.session?.[valueKey]) {
      throw new GenericError(MISSING_VALUE_ERROR_CODES[valueKey]);
    }
  }

  return request.session as SessionWith<Key>;
};

/**
 * Checks that the session project belongs to the session organization.
 *
 * @throws GenericError `PROJECT_NOT_IN_ORGANIZATION`.
 */
export const assertProjectInOrganization = ({
  project,
  organization,
}: Pick<
  SessionWith<'project' | 'organization'>,
  'project' | 'organization'
>): void => {
  if (String(project.organizationId) !== String(organization.id)) {
    throw new GenericError('PROJECT_NOT_IN_ORGANIZATION');
  }
};

/**
 * Checks a permission of the session with its targets.
 *
 * @param session - Session of the request; no session has no role.
 * @param permission - Permission to check.
 * @param targets - Targets read by the role policies, required when there are.
 * @throws GenericError `PERMISSION_DENIED`.
 */
export const assertPermission = <RequiredPermission extends Permission>(
  session: Session | null | undefined,
  permission: RequiredPermission,
  ...[targets]: {} extends PermissionTargets<RequiredPermission>
    ? [targets?: PermissionTargets<RequiredPermission>]
    : [targets: PermissionTargets<RequiredPermission>]
): void => {
  const isAllowed: (context: object) => unknown = hasPermission(
    session?.roles || [],
    permission
  );

  if (!isAllowed({ ...session, ...targets })) {
    throw new GenericError('PERMISSION_DENIED');
  }
};

/**
 * Checks that the user belongs to the Intlayer team.
 *
 * @throws GenericError `PERMISSION_DENIED`.
 */
export const assertAdmin = (session: Session | null | undefined): void => {
  if (!session?.roles?.includes('admin')) {
    throw new GenericError('PERMISSION_DENIED');
  }
};

/**
 * Checks that an Intlayer admin is signed in themselves, in the browser or
 * with `intlayer login` (CLI and MCP): a leaked access key must not give
 * access to the accounts of the users.
 *
 * @throws GenericError `PERMISSION_DENIED`.
 */
export const assertAdminSignedIn = (
  session: Session | null | undefined
): void => {
  assertAdmin(session);

  const isSignedIn =
    session?.authType === 'session' || session?.session?.isCliSession === true;

  if (session?.accessKeyId || !isSignedIn) {
    throw new GenericError('PERMISSION_DENIED');
  }
};
