import { Marketplace_Origin } from '@intlayer/design-system/routes';
import { localizedErrorResponse, requireSessionUser } from './http';
import { findMissionById, type MissionParticipantRole } from './missions';
import { findReviewerIdOfUser, parseObjectId } from './reviewers';
import type { MissionDocument, SessionUser } from './types';

/**
 * Public origin of the marketplace, for the links sent by e-mail. Not read
 * from `VITE_SITE_URL`: production builds were baked with a local value.
 */
export const getSiteUrl = (): string => Marketplace_Origin.replace(/\/$/, '');

export type MissionParticipant = {
  mission: MissionDocument;
  user: SessionUser;
  role: MissionParticipantRole;
};

/**
 * Loads a mission for its client or its reviewer.
 *
 * @returns The mission and the caller's role in it, or the response to send:
 * 401 signed out, 404 unknown, 403 for anyone else.
 */
export const loadMissionForParticipant = async (
  request: Request,
  missionIdParameter: string
): Promise<MissionParticipant | { response: Response }> => {
  const session = await requireSessionUser(request);

  if ('response' in session) return session;

  const missionId = parseObjectId(missionIdParameter);
  const mission = missionId ? await findMissionById(missionId) : null;

  if (!mission)
    return {
      response: await localizedErrorResponse(request, 404, 'missionNotFound'),
    };

  const { user } = session;

  if (mission.clientUserId === user.id) {
    return { mission, user, role: 'client' };
  }

  const reviewerId = await findReviewerIdOfUser(user.id);

  if (reviewerId?.equals(mission.reviewerId)) {
    return { mission, user, role: 'reviewer' };
  }

  return {
    response: await localizedErrorResponse(
      request,
      403,
      'notMissionParticipant'
    ),
  };
};
