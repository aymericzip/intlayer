import { GenericError } from '@utils/errors';
import type { Session, SessionContext } from '@/types/session.types';

/** Roles that ignore the environment limits of a member. */
const ENVIRONMENT_UNRESTRICTED_ROLES = new Set([
  'admin',
  'org_admin',
  'project_admin',
]);

type EnvironmentLimits = Partial<
  Pick<Session, 'roles' | 'allowedEnvironmentIds' | 'accessKeyId'>
>;

/**
 * Environments the session is limited to, `null` when it is not. The limits of
 * an access key hold whoever created it; those of a member, not for admins.
 */
const getEnvironmentLimits = ({
  roles = [],
  allowedEnvironmentIds,
  accessKeyId,
}: EnvironmentLimits): (string | null)[] | null => {
  const isUnrestricted =
    !accessKeyId &&
    roles.some((role) => ENVIRONMENT_UNRESTRICTED_ROLES.has(role));

  return isUnrestricted ? null : (allowedEnvironmentIds ?? null);
};

/**
 * Whether the session may reach an environment.
 *
 * @param session - Session of the request.
 * @param environmentId - Environment, `null` for production.
 */
export const isEnvironmentAllowed = (
  session: EnvironmentLimits,
  environmentId: { toString: () => string } | null | undefined
): boolean => {
  const limits = getEnvironmentLimits(session);

  return (
    limits === null ||
    limits.some((allowedId) =>
      environmentId
        ? String(allowedId) === String(environmentId)
        : allowedId === null
    )
  );
};

/** Filter of the documents of the environments the session may reach. */
export const getEnvironmentLimitsFilter = (
  session: EnvironmentLimits
): Partial<DictionaryEnvironmentFilter> => {
  const limits = getEnvironmentLimits(session);

  return limits === null ? {} : { environmentId: { $in: limits } };
};

/** Environment selected in the session, `null` for production. */
export const getActiveEnvironmentId = (
  session: Pick<SessionContext, 'session'> | null | undefined
): string | null => {
  const environmentId = session?.session?.activeEnvironmentId;

  return environmentId ? String(environmentId) : null;
};

/** Environments whose dictionaries a request reads. */
export type DictionaryEnvironmentFilter = {
  environmentId: string | null | { $in: (string | null)[] };
};

/**
 * Filter of the dictionaries the session reads: those of its environment. An
 * access key selects none, so a limited one reads the environments it is
 * limited to.
 *
 * @returns `null` when the environment of the session is not allowed.
 */
export const getDictionaryEnvironmentFilter = (
  session: (EnvironmentLimits & Pick<SessionContext, 'session'>) | null
): DictionaryEnvironmentFilter | null => {
  const environmentId = getActiveEnvironmentId(session);

  if (!session || isEnvironmentAllowed(session, environmentId)) {
    return { environmentId };
  }

  return session.accessKeyId
    ? { environmentId: { $in: session.allowedEnvironmentIds ?? [] } }
    : null;
};

/**
 * Checks that the session may reach the environment of a dictionary.
 *
 * @throws GenericError `ENVIRONMENT_NOT_ALLOWED`.
 */
export const assertEnvironmentAllowed = (
  session: EnvironmentLimits,
  environmentId: Parameters<typeof isEnvironmentAllowed>[1]
): void => {
  if (!isEnvironmentAllowed(session, environmentId)) {
    throw new GenericError('ENVIRONMENT_NOT_ALLOWED');
  }
};

/**
 * Same as {@link getDictionaryEnvironmentFilter}, refusing the request when the
 * environment of the session is not allowed.
 *
 * @throws GenericError `ENVIRONMENT_NOT_ALLOWED`.
 */
export const requireDictionaryEnvironmentFilter = (
  session: Parameters<typeof getDictionaryEnvironmentFilter>[0]
): DictionaryEnvironmentFilter => {
  const environmentFilter = getDictionaryEnvironmentFilter(session);

  if (!environmentFilter) throw new GenericError('ENVIRONMENT_NOT_ALLOWED');

  return environmentFilter;
};

/**
 * Environment a new dictionary is created in: the one of the session, or the
 * only one an access key is limited to.
 *
 * @throws GenericError `ENVIRONMENT_NOT_ALLOWED`.
 */
export const getNewDictionaryEnvironmentId = (
  session: EnvironmentLimits & Pick<SessionContext, 'session'>
): string | null => {
  const [onlyEnvironmentId, ...otherEnvironmentIds] =
    (session.accessKeyId && session.allowedEnvironmentIds) || [];

  if (onlyEnvironmentId !== undefined && otherEnvironmentIds.length === 0) {
    return onlyEnvironmentId;
  }

  const environmentId = getActiveEnvironmentId(session);

  assertEnvironmentAllowed(session, environmentId);

  return environmentId;
};
