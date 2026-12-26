import { SessionModel } from '@schemas/session.schema';
import {
  type EnvironmentLimits,
  findSessionEnvironment,
} from '@utils/environmentAccess';
import { mapEnvironmentToAPI } from '@utils/mapper/project';
import type { EnvironmentAPI, ProjectDocument } from '@/types/project.types';

/**
 * Resolves the active environment from the project's environments list.
 *
 * Convention: `null` in `session.activeEnvironmentId` means "production" (the
 * default environment). A real ObjectId string means a non-default environment.
 *
 * - When `sessionEnvironmentId` is null → resolves to the default environment
 *   for display purposes; does NOT write to the session (null is already correct).
 * - When `sessionEnvironmentId` is a non-default env ID → returns that env.
 * - When `sessionEnvironmentId` points to the default env (inconsistency) →
 *   normalises the session back to null.
 * - An environment the member may not reach gives way to the first allowed one.
 */
export const resolveSessionEnvironment = async ({
  projectData,
  sessionId,
  sessionEnvironmentId,
  limits = {},
}: {
  projectData: ProjectDocument | null;
  sessionId: string;
  sessionEnvironmentId: string | null;
  /** Environments of the member, and the roles that lift the limit. */
  limits?: EnvironmentLimits;
}): Promise<{
  environmentAPI: EnvironmentAPI | null;
  resolvedEnvironmentId: string | null;
}> => {
  if (!projectData?.environments?.length) {
    return { environmentAPI: null, resolvedEnvironmentId: null };
  }

  const resolvedEnvironment = findSessionEnvironment(
    projectData.environments,
    sessionEnvironmentId,
    limits
  );

  // null = production (default) convention. A project created before the
  // environments stores no production: never select another one in its place.
  const resolvedEnvironmentId =
    !resolvedEnvironment || resolvedEnvironment.isDefault
      ? null
      : String(resolvedEnvironment.id);

  // The session is sent to every member: its AI key is masked
  const environmentAPI = resolvedEnvironment
    ? mapEnvironmentToAPI(resolvedEnvironment)
    : null;

  // Sync session when stored value diverges from the resolved convention:
  // - sessionEnvironmentId is set but resolved env is the default → clear to null
  // - session has a stale / missing value for a non-default env → write the id
  const sessionNeedsUpdate = sessionEnvironmentId !== resolvedEnvironmentId;

  if (sessionNeedsUpdate) {
    await SessionModel.updateOne(
      { _id: sessionId },
      { $set: { activeEnvironmentId: resolvedEnvironmentId } }
    );
  }

  return { environmentAPI, resolvedEnvironmentId };
};
