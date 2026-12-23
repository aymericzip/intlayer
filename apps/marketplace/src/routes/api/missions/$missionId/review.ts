import { createFileRoute } from '@tanstack/react-router';
import { getApiMessage } from '#/server/apiMessages';
import {
  jsonResponse,
  localizedErrorResponse,
  parseJsonBody,
} from '#/server/http';
import { loadMissionForParticipant } from '#/server/missionAccess';
import { addRating } from '#/server/reviewers';
import { createReview, toReviewAPI } from '#/server/reviews';
import { submitReviewBodySchema } from '#/types/reviewer';

export const Route = createFileRoute('/api/missions/$missionId/review')({
  server: {
    handlers: {
      /** The client rates a completed mission, once. */
      POST: async ({ request, params }) => {
        const participant = await loadMissionForParticipant(
          request,
          params.missionId
        );

        if ('response' in participant) return participant.response;

        const body = await parseJsonBody(request, submitReviewBodySchema);

        if ('response' in body) return body.response;

        const { mission, role } = participant;

        if (role !== 'client') {
          return await localizedErrorResponse(
            request,
            403,
            'notMissionParticipant'
          );
        }

        if (mission.status !== 'completed') {
          return await localizedErrorResponse(
            request,
            400,
            'missionNotCompleted'
          );
        }

        const review = await createReview({
          missionId: mission._id,
          reviewerId: mission.reviewerId,
          rating: body.data.rating,
          comment: body.data.comment,
        });

        if (!review) {
          return await localizedErrorResponse(
            request,
            409,
            'reviewAlreadyExists'
          );
        }

        await addRating(mission.reviewerId, body.data.rating);

        return jsonResponse(toReviewAPI(review), {
          status: 201,
          message: await getApiMessage(request, 'reviewSubmitted'),
        });
      },
    },
  },
});
