import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import {
  jsonResponse,
  localizedErrorResponse,
  parseJsonBody,
} from '#/server/http';
import { loadMissionForParticipant } from '#/server/missionAccess';
import {
  canUpdateMissionStatus,
  toMissionAPI,
  updateMissionStatus,
} from '#/server/missions';
import { incrementMissionCount } from '#/server/reviewers';
import { updateMissionStatusBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/missions/$missionId/status')({
  server: {
    handlers: {
      /** Moves a mission along its workflow, as its client or reviewer. */
      PUT: async ({ request, params }) => {
        const participant = await loadMissionForParticipant(
          request,
          params.missionId
        );

        if ('response' in participant) return participant.response;

        const body = await parseJsonBody(
          request,
          updateMissionStatusBodySchema
        );

        if ('response' in body) return body.response;

        const { mission, role } = participant;
        const nextStatus = body.data.status;

        if (!canUpdateMissionStatus(role, mission.status, nextStatus)) {
          return await localizedErrorResponse(
            request,
            400,
            'invalidStatusTransition'
          );
        }

        const updated = await updateMissionStatus(
          mission._id,
          mission.status,
          nextStatus
        );

        if (!updated) {
          return await localizedErrorResponse(request, 409, 'missionChanged');
        }

        // Credit the mission's reviewer: the caller is the client here
        if (nextStatus === 'completed') {
          await incrementMissionCount(mission.reviewerId);
        }

        return jsonResponse(toMissionAPI(updated), {
          message: await getApiMessage(request, 'missionStatusUpdated'),
        });
      },
    },
  },
});
