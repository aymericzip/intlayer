import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import { SessionModel } from '@schemas/session.schema';
import { UserModel } from '@schemas/user.schema';
import { GenericError } from '@utils/errors';
import { Types } from 'mongoose';
import type { SessionDataApi } from '@/types/session.types';

// ─── Context restore ──────────────────────────────────────────────────────────

type RestoreSessionContextInput = {
  sessionId: string;
  currentOrganizationId: string | null;
  currentProjectId: string | null;
  lastActiveOrganizationId: string | null | undefined;
  lastActiveProjectId: string | null | undefined;
};

type RestoreSessionContextResult = {
  organizationId: string | null;
  projectId: string | null;
};

/**
 * When a session has no active org/project but the user document remembers
 * their last active context, restores those IDs into the session row.
 * Returns the resolved IDs (possibly unchanged) so the caller can proceed.
 */
export const restoreSessionContext = async ({
  sessionId,
  currentOrganizationId,
  currentProjectId,
  lastActiveOrganizationId,
  lastActiveProjectId,
}: RestoreSessionContextInput): Promise<RestoreSessionContextResult> => {
  const restoredOrganizationId =
    currentOrganizationId ?? lastActiveOrganizationId ?? null;
  const restoredProjectId = currentProjectId ?? lastActiveProjectId ?? null;

  const needsWrite =
    restoredOrganizationId !== currentOrganizationId ||
    restoredProjectId !== currentProjectId;

  if (needsWrite) {
    await SessionModel.updateOne(
      { _id: sessionId },
      {
        $set: {
          activeOrganizationId: restoredOrganizationId,
          activeProjectId: restoredProjectId,
        },
      }
    );
  }

  return {
    organizationId: restoredOrganizationId,
    projectId: restoredProjectId,
  };
};

// ─── Zombie cleanup ───────────────────────────────────────────────────────────

type ZombieCleanupInput = {
  sessionId: string;
  userId: string | Types.ObjectId | null;
  /** The ID stored in the session, if any. */
  storedOrganizationId: string | null | undefined;
  /** Whether the org document was found in the DB. */
  organizationExists: boolean;
  /** The ID stored in the session, if any. */
  storedProjectId: string | null | undefined;
  /** Whether the project document was found in the DB. */
  projectExists: boolean;
};

export type ZombieCleanupResult = {
  /** True when the org ref was stale and has been cleared. */
  organizationCleared: boolean;
  /** True when the project ref was stale and has been cleared (also true when org cleared). */
  projectCleared: boolean;
};

/**
 * Detects "zombie" session references — IDs that were stored in the session
 * but whose documents no longer exist — and clears them from both the session
 * row and the user's last-active fields.
 *
 * Cascade rules:
 *   - Stale org  → clears org + project + environment
 *   - Stale project only → clears project + environment (org untouched)
 *
 * Returns null when no stale references are found.
 */
export const clearZombieSessionContext = async ({
  sessionId,
  userId,
  storedOrganizationId,
  organizationExists,
  storedProjectId,
  projectExists,
}: ZombieCleanupInput): Promise<ZombieCleanupResult | null> => {
  const organizationIsZombie = Boolean(
    storedOrganizationId && !organizationExists
  );
  const projectIsZombie = Boolean(storedProjectId && !projectExists);

  if (!organizationIsZombie && !projectIsZombie) return null;

  const sessionUpdate: Partial<SessionDataApi> = {};
  const userUpdate: Record<string, null> = {};

  if (organizationIsZombie) {
    sessionUpdate.activeOrganizationId = undefined;
    sessionUpdate.activeProjectId = undefined;
    sessionUpdate.activeEnvironmentId = undefined;
    userUpdate.lastActiveOrganizationId = null;
    userUpdate.lastActiveProjectId = null;
  } else {
    // Project-only zombie: leave org intact
    sessionUpdate.activeProjectId = undefined;
    sessionUpdate.activeEnvironmentId = undefined;
    userUpdate.lastActiveProjectId = null;
  }

  const writes: Promise<unknown>[] = [
    SessionModel.updateOne(
      { _id: sessionId },
      // Convert undefined values → null for MongoDB
      {
        $set: Object.fromEntries(
          Object.keys(sessionUpdate).map((key) => [key, null])
        ),
      }
    ),
  ];

  if (userId) {
    const userObjectId =
      typeof userId === 'string' ? new Types.ObjectId(userId) : userId;
    writes.push(
      UserModel.updateOne({ _id: userObjectId }, { $set: userUpdate })
    );
  }

  await Promise.all(writes);

  return {
    organizationCleared: organizationIsZombie,
    projectCleared: organizationIsZombie || projectIsZombie,
  };
};

// ─── Active context ───────────────────────────────────────────────────────────

/** Session whose active context is stored, browser or CLI. */
type StoredSession = Pick<SessionDataApi, 'id' | 'isCliSession'>;

/**
 * Selects an environment of the active project of a session.
 *
 * @param session - Browser session, or session of a CLI token.
 * @param environmentId - The environment, `null` for production (default).
 */
export const setActiveEnvironment = async (
  session: StoredSession,
  environmentId: string | null
): Promise<void> => {
  if (session.isCliSession) {
    await CliSessionTokenModel.updateOne(
      { _id: session.id },
      { $set: { environmentId } }
    );
    return;
  }

  await SessionModel.updateOne(
    { _id: session.id },
    { $set: { activeEnvironmentId: environmentId } }
  );
};

type SetActiveSessionContextInput = {
  sessionId: string;
  /** Whether `sessionId` is the one of a CLI session token. */
  isCliSession?: boolean;
  userId: string | Types.ObjectId | null | undefined;
  organizationId: string;
  /** null clears the active project (and its environment). */
  projectId: string | null;
  environmentId?: string | null;
};

/**
 * Makes an organization (and optionally a project) the active context of a
 * session, and remembers it as the user's last-active context.
 *
 * A CLI session only moves itself: an agent switching project must not change
 * the project the user finds in the dashboard.
 */
export const setActiveSessionContext = async ({
  sessionId,
  isCliSession,
  userId,
  organizationId,
  projectId,
  environmentId = null,
}: SetActiveSessionContextInput): Promise<void> => {
  if (isCliSession) {
    // In the filter, so a limited token never leaves its scope
    const { matchedCount } = await CliSessionTokenModel.updateOne(
      {
        _id: sessionId,
        $or: [
          { scope: { $in: ['user', null] } },
          { scope: 'organization', organizationId },
          ...(projectId ? [{ scope: 'project' as const, projectId }] : []),
        ],
      },
      { $set: { organizationId, projectId, environmentId } }
    );

    if (matchedCount === 0) throw new GenericError('PERMISSION_DENIED');
    return;
  }

  const writes: Promise<unknown>[] = [
    SessionModel.updateOne(
      { _id: sessionId },
      {
        $set: {
          activeOrganizationId: organizationId,
          activeProjectId: projectId,
          activeEnvironmentId: environmentId,
        },
      }
    ),
  ];

  if (userId) {
    const userObjectId =
      typeof userId === 'string' ? new Types.ObjectId(userId) : userId;

    writes.push(
      UserModel.updateOne(
        { _id: userObjectId },
        {
          $set: {
            lastActiveOrganizationId: organizationId,
            lastActiveProjectId: projectId,
          },
        }
      )
    );
  }

  await Promise.all(writes);
};
